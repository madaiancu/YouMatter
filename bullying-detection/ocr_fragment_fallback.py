"""
Fallback pentru text fragmentat din OCR — toate tipurile de bullying.
Folosește keyword-urile din extract_and_label_data cu potrivire tolerantă la erori OCR.
"""

import re
import unicodedata
from typing import Dict, List

from extract_and_label_data import KEYWORDS, SEVERITY_KEYWORDS

_TYPE_PRIORITY = [
    "amenintare",
    "sexual",
    "santaj",
    "discriminare",
    "doxxing",
    "cyber",
    "excludere",
    "verbal",
]

def _strip_diacritics(value: str) -> str:
    normalized = unicodedata.normalize("NFD", value)
    return "".join(ch for ch in normalized if unicodedata.category(ch) != "Mn")

def _normalize(text: str) -> str:
    return _strip_diacritics(text.lower())

def _fuzzy_token_match(token: str, haystack: str) -> bool:
    if len(token) < 3:
        return token in haystack
    if token in haystack:
        return True

    if len(token) >= 4 and token[1:] in haystack:
        return True
    if len(token) >= 4 and token[:-1] in haystack:
        return True
    if len(token) >= 5 and token[:4] in haystack:
        return True
    return False

def _keyword_matches_fragment(keyword: str, text: str) -> bool:
    keyword_norm = _normalize(keyword)
    text_norm = _normalize(text)
    text_compact = re.sub(r"\s+", "", text_norm)

    if keyword_norm in text_norm:
        return True
    if keyword_norm.replace(" ", "") in text_compact:
        return True

    parts = [p for p in re.split(r"\s+", keyword_norm) if len(p) >= 3]
    if not parts:
        return _fuzzy_token_match(keyword_norm, text_norm)

    return all(
        _fuzzy_token_match(part, text_norm) or _fuzzy_token_match(part, text_compact)
        for part in parts
    )

def detect_types_from_fragment(text: str) -> List[str]:
    detected: List[str] = []
    for btype, keywords in KEYWORDS.items():
        for keyword in keywords:
            if _keyword_matches_fragment(keyword, text):
                detected.append(btype)
                break
    return list(dict.fromkeys(detected))

def detect_severity_slug(text: str, types: List[str]) -> str:
    for severity_slug, severity_label, keywords in [
        ("ridicata", "ridicată", SEVERITY_KEYWORDS["ridicată"]),
        ("medie", "medie", SEVERITY_KEYWORDS["medie"]),
        ("scazuta", "scăzută", SEVERITY_KEYWORDS["scăzută"]),
    ]:
        for keyword in keywords:
            if _keyword_matches_fragment(keyword, text):
                return severity_slug

    if "amenintare" in types or "sexual" in types:
        return "ridicata"
    if types:
        return "medie"
    return "scazuta"

def _pick_primary_type(types: List[str]) -> str:
    for candidate in _TYPE_PRIORITY:
        if candidate in types:
            return candidate
    return types[0]

def apply_ocr_fragment_fallback(text: str, bert_result: Dict) -> Dict:
    """
    Dacă BERT nu detectează bullying pe text OCR fragmentat,
    reîncearcă cu keyword-uri pentru toate tipurile.
    """
    if bert_result.get("is_bullying") and bert_result.get("types"):
        return bert_result

    fragment_types = detect_types_from_fragment(text)
    if not fragment_types:
        return bert_result

    primary_type = _pick_primary_type(fragment_types)
    severity = detect_severity_slug(text, fragment_types)
    type_scores = dict(bert_result.get("type_scores") or {})
    for bullying_type in fragment_types:
        type_scores[bullying_type] = max(float(type_scores.get(bullying_type, 0)), 0.75)

    confidence = max(float(bert_result.get("confidence") or 0), 0.75)

    return {
        **bert_result,
        "is_bullying": True,
        "types": fragment_types,
        "primary_type": primary_type,
        "severity": severity,
        "confidence": confidence,
        "type_scores": type_scores,
    }
