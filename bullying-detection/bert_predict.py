"""
Predicție cu modelele BERT fine-tuned.
Modele necesare:
- models_bert/is_bullying
- models_bert/bullying_types (multi-label, 8 tipuri)
- models_bert/severity (multi-clasă severitate; opțional — fără el se folosește euristica din scoruri)

CLI:
- python bert_predict.py "text..."
- python bert_predict.py --json   (stdin: {"text":"..."} sau {"screenshotBase64":"..."})
- python bert_predict.py --daemon (proces persistent: câte un JSON pe linie stdin → JSON pe linie stdout)
"""

from __future__ import annotations

import base64
import json
import os
import re
import sys
from pathlib import Path
from typing import Dict, List, Optional

os.environ.setdefault("TRANSFORMERS_VERBOSITY", "error")
os.environ.setdefault("TOKENIZERS_PARALLELISM", "false")
os.environ.setdefault("HF_HUB_DISABLE_PROGRESS_BARS", "1")

import torch
from transformers import AutoTokenizer, AutoModelForSequenceClassification

from ocr_fragment_fallback import apply_ocr_fragment_fallback

ROOT = Path(__file__).parent
MODELS_DIR = ROOT / "models_bert"

_AMENINTARE_CLARA = re.compile(
    r"\b(te\s+omor|m[aă]\s+omor|m[aă]\s+omoar[aă]|te\s+împușc|te\s+fac\s+praf)\b",
    re.IGNORECASE,
)

_THREAT_PHRASES = [
    "te bat",
    "te omor",
    "o sa te bat",
    "o să te bat",
    "te distrug",
    "te calc",
    "iti rup",
    "îți rup",
    "te fac praf",
    "vezi ca te bat",
    "vezi că te bat",
]

_BENIGN_THREAT_PLAY = re.compile(
    r"""
    te\s+bat\s+la\s+(fifa|fotbal|joc|ping|pong|mario|kart|sah|șah|cs|tenis|quiz|trivia|curse|rocket)
  | te\s+omor\s+la\s+(fifa|fotbal|joc|rocket)
  | o\s*s[ăa]\s+te\s+bat\s+la\s+(fifa|joc|mario|kart)
  | mori\s+de\s+ras
  | mor\s+de\s+ras
  | mor\s+de\s+râs
  | (îți|iti)\s+rup\s+record
  | te\s+distrug\s+la\s+(quiz|trivia|sah|șah)
  | te\s+fac\s+praf\s+la\s+(cs|duel|trivia|meme)
  | vezi\s+c[ăa]\s+te\s+bat\s+la\s+(sah|șah|ping|tenis|mas[ăa])
  | te\s+calc\s+la\s+curse
    """,
    re.IGNORECASE | re.VERBOSE,
)

def _is_benign_playful_threat_context(text: str) -> bool:
    return bool(_BENIGN_THREAT_PLAY.search(text))

def _contains_explicit_threat(text: str) -> bool:
    if _is_benign_playful_threat_context(text):
        return False
    lowered = text.lower()
    return any(phrase in lowered for phrase in _THREAT_PHRASES)

SEVERITY_BERT_TO_API = {
    "scazuta": "scăzută",
    "medie": "medie",
    "ridicata": "ridicată",
}

try:
    from ocr.ocr_utils import (
        process_screenshot,
        clean_ocr_text,
        extract_text_from_bytes,
        check_ocr_available,
    )

    HAS_OCR = True
except ImportError:
    HAS_OCR = False

class BertHeads:
    def __init__(self) -> None:
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self.loaded = False
        self.has_severity_model = False

    def load(self) -> None:
        bin_dir = MODELS_DIR / "is_bullying"
        type_dir = MODELS_DIR / "bullying_types"
        sev_dir = MODELS_DIR / "severity"
        if not bin_dir.exists() or not type_dir.exists():
            raise FileNotFoundError(
                "Lipsesc modelele BERT. Ruleaza: python prepare_bert_dataset.py && python bert_train.py"
            )

        self.bin_tok = AutoTokenizer.from_pretrained(str(bin_dir))
        self.bin_model = AutoModelForSequenceClassification.from_pretrained(str(bin_dir)).to(self.device)
        self.type_tok = AutoTokenizer.from_pretrained(str(type_dir))
        self.type_model = AutoModelForSequenceClassification.from_pretrained(str(type_dir)).to(self.device)

        if sev_dir.exists() and (sev_dir / "config.json").exists():
            self.sev_tok = AutoTokenizer.from_pretrained(str(sev_dir))
            self.sev_model = AutoModelForSequenceClassification.from_pretrained(str(sev_dir)).to(self.device)
            self.has_severity_model = True
        else:
            self.has_severity_model = False

        self.loaded = True

    @torch.inference_mode()
    def predict(self, text: str, ocr_source: bool = False) -> Dict:
        if not self.loaded:
            self.load()

        bin_inputs = self.bin_tok(text, return_tensors="pt", truncation=True, padding=True, max_length=128).to(
            self.device
        )
        bin_logits = self.bin_model(**bin_inputs).logits
        bin_probs = torch.softmax(bin_logits, dim=-1).squeeze(0).cpu().tolist()
        bin_pred_id = int(torch.argmax(bin_logits, dim=-1).item())
        is_bullying_binary = self.bin_model.config.id2label[bin_pred_id] == "1"

        type_inputs = self.type_tok(text, return_tensors="pt", truncation=True, padding=True, max_length=128).to(
            self.device
        )
        type_logits = self.type_model(**type_inputs).logits
        type_probs = torch.sigmoid(type_logits).squeeze(0).cpu().tolist()
        threshold = 0.35 if ocr_source else 0.5

        id2label = self.type_model.config.id2label
        type_scores: Dict[str, float] = {}
        for i in range(len(type_probs)):
            name = str(id2label[i]).lower()
            p = float(type_probs[i])
            type_scores[name] = round(p, 3)

        labels_probs: List[tuple] = [
            (str(id2label[i]).lower(), float(type_probs[i])) for i in range(len(type_probs))
        ]
        labels_probs.sort(key=lambda x: x[1], reverse=True)
        primary_type: Optional[str] = labels_probs[0][0] if labels_probs else None

        predicted_types: List[str] = [name for name, p in labels_probs if p >= threshold]

        if not is_bullying_binary:
            predicted_types = []
            primary_type = None
            conf = 1.0 - float(bin_probs[1] if len(bin_probs) > 1 else 0.0)
        else:
            if not predicted_types:
                best_i = int(max(range(len(type_probs)), key=lambda i: type_probs[i]))
                predicted_types = [str(id2label[best_i]).lower()]
                primary_type = predicted_types[0]
            max_p = float(labels_probs[0][1]) if labels_probs else 0.0
            conf = round(max_p, 3)
            if (
                primary_type == "verbal"
                and _AMENINTARE_CLARA.search(text)
                and float(type_scores.get("amenintare", 0)) >= 0.25
            ):
                primary_type = "amenintare"

        severity = "scazuta"
        severity_probs: Optional[Dict[str, float]] = None
        if not is_bullying_binary:
            conf = round(conf, 3) if isinstance(conf, float) else conf
        elif self.has_severity_model:
            sev_inputs = self.sev_tok(
                text, return_tensors="pt", truncation=True, padding=True, max_length=128
            ).to(self.device)
            sev_logits = self.sev_model(**sev_inputs).logits
            sev_soft = torch.softmax(sev_logits, dim=-1).squeeze(0).cpu()
            sev_id2 = self.sev_model.config.id2label
            severity_probs = {}
            for i in range(sev_soft.shape[0]):
                slug = str(sev_id2[i]).lower()
                severity_probs[slug] = round(float(sev_soft[i].item()), 4)
            sev_pred_id = int(torch.argmax(sev_logits, dim=-1).item())
            severity = str(sev_id2[sev_pred_id]).lower()
            if severity == "critica":
                severity = "ridicata"
            conf = round(float(sev_soft[sev_pred_id].item()), 3)
        elif predicted_types:
            max_p = float(labels_probs[0][1]) if labels_probs else 0.0
            if max_p >= 0.70:
                severity = "ridicata"
            elif max_p >= 0.50:
                severity = "medie"
            else:
                severity = "scazuta"
            conf = round(max_p, 3)
        else:
            conf = round(conf, 3) if isinstance(conf, float) else conf

        if (
            is_bullying_binary
            and primary_type == "amenintare"
            and predicted_types
        ):
            severity = "ridicata"
            p_am = float(type_scores.get("amenintare", 0.0))
            conf = round(max(p_am, float(conf) if isinstance(conf, (int, float)) else 0.0), 3)
            if severity_probs:
                if "critica" in severity_probs:
                    del severity_probs["critica"]
                severity_probs = {k: 0.0 for k in severity_probs}
                severity_probs["ridicata"] = 1.0

        is_bullying = bool(is_bullying_binary and len(predicted_types) > 0)
        if _contains_explicit_threat(text):
            is_bullying = True
            primary_type = "amenintare"
            severity = "ridicata"
            if "amenintare" not in predicted_types:
                predicted_types = ["amenintare", *predicted_types]
            if severity_probs is not None:
                severity_probs = {k: 0.0 for k in severity_probs if k != "critica"}
                severity_probs["ridicata"] = 1.0

        result = {
            "is_bullying": is_bullying,
            "types": predicted_types,
            "primary_type": primary_type,
            "severity": severity,
            "confidence": round(conf, 3) if isinstance(conf, float) else conf,
            "type_scores": type_scores,
            "severity_probs": severity_probs,
        }

        if ocr_source:
            result = apply_ocr_fragment_fallback(text, result)

        return result

_heads: Optional[BertHeads] = None

def get_heads() -> BertHeads:
    global _heads
    if _heads is None:
        _heads = BertHeads()
    return _heads

def _format_api(raw: Dict) -> Dict:
    sev_slug = raw["severity"]
    if sev_slug == "critica":
        sev_slug = "ridicata"
    sev = SEVERITY_BERT_TO_API.get(sev_slug, raw["severity"])
    probs = {k: float(v) for k, v in raw["type_scores"].items()}
    sev_probs_raw = raw.get("severity_probs") or {}
    if sev_probs_raw:
        severity_probabilities = {
            SEVERITY_BERT_TO_API.get(k, k): float(v) for k, v in sev_probs_raw.items()
        }
    else:
        severity_probabilities = {sev: 1.0}
    return {
        "is_bullying": raw["is_bullying"],
        "types": raw["types"],
        "primary_type": raw.get("primary_type"),
        "severity": sev,
        "confidence": raw["confidence"],
        "type_probabilities": probs,
        "severity_probabilities": severity_probabilities,
    }

def predict_text(text: str) -> Dict:
    raw = get_heads().predict(text)
    return _format_api(raw)

def _predict_from_ocr_text(cleaned_text: str, raw_text: str = "") -> Dict:
    heads = get_heads()
    best = heads.predict(cleaned_text, ocr_source=True)
    if raw_text:
        alt = (clean_ocr_text(raw_text) if HAS_OCR else raw_text.strip()) or raw_text.strip()
        if alt and alt != cleaned_text:
            candidate = heads.predict(alt, ocr_source=True)
            if candidate.get("is_bullying") and not best.get("is_bullying"):
                best = candidate
            elif candidate.get("is_bullying") and best.get("is_bullying"):
                if float(candidate.get("confidence") or 0) > float(best.get("confidence") or 0):
                    best = candidate
    return best

def predict_image(image_path: str) -> Dict:
    if not HAS_OCR:
        return {
            "error": "OCR not available. Install pytesseract and Pillow.",
            "input_type": "image",
            "types": [],
            "severity": "necunoscut",
            "confidence": 0.0,
        }
    if not check_ocr_available():
        return {
            "error": "Tesseract not found. Install Tesseract OCR.",
            "input_type": "image",
            "types": [],
            "severity": "necunoscut",
            "confidence": 0.0,
        }
    cleaned_text, success, raw_text = process_screenshot(image_path)
    if not success:
        return {
            "error": "Could not extract text from image",
            "input_type": "image",
            "extracted_text": raw_text,
            "types": [],
            "severity": "necunoscut",
            "confidence": 0.0,
        }
    out = _format_api(_predict_from_ocr_text(cleaned_text, raw_text))
    out["input_type"] = "image"
    out["extracted_text"] = cleaned_text
    return out

def predict_image_bytes(image_bytes: bytes) -> Dict:
    if not HAS_OCR:
        return {
            "error": "OCR not available",
            "input_type": "image",
            "types": [],
            "severity": "necunoscut",
            "confidence": 0.0,
        }
    raw_text, success = extract_text_from_bytes(image_bytes)
    if not success:
        return {
            "error": "Could not extract text from image",
            "input_type": "image",
            "types": [],
            "severity": "necunoscut",
            "confidence": 0.0,
        }
    cleaned_text = clean_ocr_text(raw_text)
    if len(cleaned_text) < 10:
        return {
            "error": "Insufficient text extracted from image",
            "input_type": "image",
            "extracted_text": raw_text,
            "types": [],
            "severity": "necunoscut",
            "confidence": 0.0,
        }
    out = _format_api(_predict_from_ocr_text(cleaned_text, raw_text))
    out["input_type"] = "image"
    out["extracted_text"] = cleaned_text
    return out

def predict_image_base64(base64_string: str) -> Dict:
    try:
        if "," in base64_string:
            base64_string = base64_string.split(",")[1]
        image_bytes = base64.b64decode(base64_string)
        return predict_image_bytes(image_bytes)
    except Exception as e:
        return {
            "error": f"Invalid base64 image: {e}",
            "input_type": "image",
            "types": [],
            "severity": "necunoscut",
            "confidence": 0.0,
        }

def analyze_input(
    text: Optional[str] = None,
    image_path: Optional[str] = None,
    image_base64: Optional[str] = None,
) -> Dict:
    if text is not None and text.strip():
        result = predict_text(text.strip())
        result["input_type"] = "text"
        return result
    if image_path is not None:
        return predict_image(image_path)
    if image_base64 is not None:
        return predict_image_base64(image_base64)
    return {
        "error": "No input provided. Provide text, image_path, or image_base64.",
        "types": [],
        "severity": "necunoscut",
        "confidence": 0.0,
    }

def predict_from_payload(payload: dict) -> Dict:
    text = (payload.get("text") or "").strip()
    screenshot_b64 = payload.get("screenshotBase64") or payload.get("screenshot") or ""
    if isinstance(screenshot_b64, str) and "base64," in screenshot_b64:
        screenshot_b64 = screenshot_b64.split("base64,", 1)[-1]

    if text:
        return get_heads().predict(text)
    if screenshot_b64:
        try:
            img_bytes = base64.b64decode(screenshot_b64, validate=False)
        except Exception as e:
            return {"error": f"base64 invalid: {e}"}
        img_res = predict_image_bytes(img_bytes)
        if img_res.get("error"):
            return {"error": img_res["error"]}
        t = img_res.get("extracted_text") or ""
        return get_heads().predict(t, ocr_source=True)
    return {"error": "Lipsește text sau screenshotBase64"}

def run_json_mode() -> None:
    raw_in = sys.stdin.read()
    if not raw_in.strip():
        print(json.dumps({"error": "stdin gol"}, ensure_ascii=False))
        sys.exit(1)
    try:
        payload = json.loads(raw_in)
    except json.JSONDecodeError as e:
        print(json.dumps({"error": f"JSON invalid: {e}"}, ensure_ascii=False))
        sys.exit(1)

    try:
        r = predict_from_payload(payload)
        print(json.dumps(r, ensure_ascii=False))
        if r.get("error"):
            sys.exit(1)
    except FileNotFoundError as e:
        print(json.dumps({"error": str(e)}, ensure_ascii=False))
        sys.exit(1)
    except Exception as e:
        print(json.dumps({"error": str(e)}, ensure_ascii=False))
        sys.exit(1)
    sys.exit(0)

def run_daemon_mode() -> None:
    try:
        get_heads().load()
    except Exception as e:
        sys.stderr.write("FAILED\n")
        sys.stderr.flush()
        print(json.dumps({"error": str(e)}, ensure_ascii=False), flush=True)
        sys.exit(1)

    sys.stderr.write("READY\n")
    sys.stderr.flush()

    for raw_line in sys.stdin:
        line = raw_line.strip()
        if not line or line == "SHUTDOWN":
            break
        try:
            payload = json.loads(line)
            r = predict_from_payload(payload)
            print(json.dumps(r, ensure_ascii=False), flush=True)
        except json.JSONDecodeError as e:
            print(json.dumps({"error": f"JSON invalid: {e}"}, ensure_ascii=False), flush=True)
        except Exception as e:
            print(json.dumps({"error": str(e)}, ensure_ascii=False), flush=True)

def main() -> None:
    args = sys.argv[1:]
    if args and args[0] == "--daemon":
        run_daemon_mode()
        return
    if args and args[0] == "--json":
        run_json_mode()
        return
    cli_text = " ".join(args).strip()
    m = get_heads()
    if cli_text:
        print(m.predict(cli_text))
        return
    print("BERT predictor ready. Scrie text (quit pentru iesire).")
    while True:
        text = input("> ").strip()
        if text.lower() in {"quit", "exit", "q"}:
            break
        if not text:
            continue
        print(m.predict(text))

if __name__ == "__main__":
    main()
