"""
Completează data.csv cu exemple sintetice până la ținte per tip (single-label).
Citește data/data.csv, numără aparițiile fiecărui tip (inclusiv în etichete mixte),
generează rânduri lipsă, scrie data/data_balanced.csv (original + noi).

Rulează: python balance_dataset_to_targets.py
"""
from __future__ import annotations

import csv
import random
import re
import sys
from collections import Counter
from pathlib import Path
from typing import Dict, List, Tuple

ROOT = Path(__file__).parent
DATA_CSV = ROOT / "data" / "data.csv"
OUT_CSV = ROOT / "data" / "data_balanced.csv"

TARGETS: Dict[str, int] = {
    "verbal": 600,
    "cyber": 400,
    "excludere": 450,
    "amenintare": 500,
    "discriminare": 420,
    "sexual": 420,
    "santaj": 500,
    "doxxing": 500,
}

LABELS = list(TARGETS.keys())
SEVERITY_DEFAULT = "medie"
SEVERITY_HIGH = "ridicata"

def count_label_occurrences(rows: List[dict]) -> Counter:
    c: Counter = Counter()
    for r in rows:
        for t in str(r.get("types", "")).split(";"):
            t = t.strip().lower()
            if t in TARGETS:
                c[t] += 1
    return c

def _pick_severity(kind: str, rnd: random.Random) -> str:
    if kind in ("amenintare", "santaj", "doxxing"):
        return SEVERITY_HIGH if rnd.random() < 0.75 else SEVERITY_DEFAULT
    if kind in ("sexual", "discriminare"):
        return SEVERITY_HIGH if rnd.random() < 0.55 else SEVERITY_DEFAULT
    if kind == "excludere":
        return SEVERITY_HIGH if rnd.random() < 0.25 else SEVERITY_DEFAULT
    return SEVERITY_DEFAULT

def synth_verbal(rnd: random.Random) -> str:
    a = [
        "esti penibil azi",
        "nu te suport",
        "fa-te ca nu te vad",
        "ai facut de ras clasa",
        "esti slab la oral",
        "nu te baga in seama",
        "esti enervant rau",
        "te-ai facut de ras singur",
        "nu te mai suport",
        "esti ultimul",
        "nu vreau sa vorbesc cu tine",
        "esti jalnic",
        "te bat la orice",
        "nu te respect deloc",
        "esti un ratat",
        "nu ai ce cauta aici",
        "esti de toata jena",
        "nu te mai suport deloc",
        "esti ridicol",
        "nu meriti sa fii aici",
        "esti slab",
        "esti prost",
        "nu esti bun la nimic",
        "te urasc",
        "nu te mai suport deloc",
        "esti obositor",
        "nu ai stil",
        "esti ratat",
        "nu te bag in seama",
        "esti de ras",
        "esti penibil",
        "nu ai ce cauta",
        "esti slab rau",
        "nu te vreau aici",
        "esti ultimul din clasa",
        "nu te respect",
        "esti de jos",
        "nu te suport deloc",
        "esti enervant",
        "esti toxic",
        "nu ai caracter",
        "esti slab la invatat",
        "esti de toata jena azi",
        "nu te mai bag in seama",
        "esti jalnic rau",
        "nu ai valoare",
        "esti zero",
        "nu contezi",
        "esti nimic",
        "nu te vrea nimeni",
    ]
    b = [
        "serios",
        "pe bune",
        "chiar asa",
        "de ce esti asa",
        "nu mai fa asta",
        "opreste-te",
        "gata",
        "ajunge",
        "las-o",
        "termina",
        "nu mai zice",
        "taci",
        "nu mai",
    ]
    c = ["azi", "maine", "la scoala", "in clasa", "pe coridor", "la ora", "mereu", "iar"]
    mode = rnd.random()
    if mode < 0.4:
        return rnd.choice(a)
    if mode < 0.75:
        return f"{rnd.choice(a)}, {rnd.choice(b)}"
    return f"{rnd.choice(a)} {rnd.choice(c)}"

def synth_cyber(rnd: random.Random) -> str:
    a = [
        "ti-am dat unfriend",
        "ti-am dat block",
        "nu mai comenta la postarile mele",
        "te-am dat report",
        "spam pe profilul tau",
        "ti-am dat mute in grup",
        "nu mai da tag la mine",
        "sterge comentariul ala",
        "ti-am dat restrict pe insta",
        "nu mai trimite mesaje pe grup",
        "te fac de ras pe story",
        "screenshot la ce ai zis",
        "toata lumea a vazut mesajul tau",
        "public ce ai scris",
        "share la toti ce ai zis",
    ]
    return rnd.choice(a)

def synth_excludere(rnd: random.Random) -> str:
    a = [
        "nu te primim in grup",
        "nu vii la noi",
        "nu te bagam in seama",
        "esti exclus din chat",
        "nu te invitam",
        "nu faci parte din grupul nostru",
        "nu te vrem la masa",
        "nu te asezi la noi",
        "nu te bagam in echipa",
        "ramai singur",
        "nu te mai chemam",
        "nu faci parte din gașca",
        "nu te primim la petrecere",
        "nu te vrem la proiect",
    ]
    return rnd.choice(a)

def synth_amenintare(rnd: random.Random) -> str:
    a = [
        "te bat maine dupa scoala",
        "te astept la iesire",
        "daca mai vii iti fac probleme",
        "ai grija la tine",
        "nu te mai las in pace",
        "te caut eu",
        "termini rau daca mai continui",
        "o sa vezi tu",
        "nu scapi de mine",
        "iti fac rau daca",
        "te prind si iti arat eu",
        "vezi ca nu e gluma",
    ]
    return rnd.choice(a)

def synth_discriminare(rnd: random.Random) -> str:
    a = [
        "pleaca in tara ta",
        "nu ai ce cauta aici",
        "esti inferior",
        "aia e din cauza ta ca esti",
        "nu te suport din cauza religiei",
        "te urasc pentru ca esti",
        "nu te suport pentru cum arati",
        "esti slab din cauza etniei",
        "nu te bagam in seama",
        "esti diferit si rau",
        "nu meriti sa fii egal cu noi",
        "nu te acceptam",
    ]
    return rnd.choice(a)

def synth_sexual(rnd: random.Random) -> str:
    a = [
        "trimite poza",
        "nu faci sexy",
        "esti urat la corp",
        "comentarii despre cum te imbraci",
        "glume murdare despre tine",
        "te ating fara voie",
        "glume despre cum arati",
        "esti slab la aspect",
        "nu te suport cum te porti",
    ]
    return rnd.choice(a)

def synth_santaj(rnd: random.Random) -> str:
    a = [
        "daca nu imi dai bani zic la toti",
        "daca nu faci ce zic public tot",
        "daca nu asculti trimit poza",
        "daca nu taci iti dau in cap",
        "daca nu imi dai tema iti fac rau",
        "daca nu faci ce zic te raportez",
        "daca nu imi dai nu scapi",
        "daca nu asculti trimit la profa",
        "daca nu taci public totul",
    ]
    return rnd.choice(a)

def synth_doxxing(rnd: random.Random) -> str:
    a = [
        "stiu unde stai",
        "am adresa ta",
        "le spun tuturor unde locuiesti",
        "public numarul tau",
        "am gasit pe net datele tale",
        "dau share la adresa ta",
        "le spun unde e scoala ta",
        "am poza ta de pe profil",
        "public tot despre tine",
        "stiu unde te duci",
    ]
    return rnd.choice(a)

SYNTH = {
    "verbal": synth_verbal,
    "cyber": synth_cyber,
    "excludere": synth_excludere,
    "amenintare": synth_amenintare,
    "discriminare": synth_discriminare,
    "sexual": synth_sexual,
    "santaj": synth_santaj,
    "doxxing": synth_doxxing,
}

def _vary(text: str, rnd: random.Random) -> str:
    """Variații ușoare: diacritice, spații, punctuație."""
    t = text
    if rnd.random() < 0.35:
        t = t.replace("ș", "s").replace("ț", "t").replace("ă", "a").replace("â", "a").replace("î", "i")
    if rnd.random() < 0.2:
        t = t + rnd.choice(["", ".", "!", ".."])
    return re.sub(r"\s+", " ", t).strip()

def generate_missing_rows(needed: Dict[str, int], seed: int = 42) -> List[Dict[str, str]]:
    rnd = random.Random(seed)
    out: List[Dict[str, str]] = []
    for label, n in needed.items():
        if n <= 0:
            continue
        gen = SYNTH[label]
        seen: set[str] = set()
        added = 0
        attempts = 0
        while added < n and attempts < max(n * 80, 500):
            attempts += 1
            base = _vary(gen(rnd), rnd)
            text = base
            suf = 0
            while text in seen:
                suf += 1
                text = f"{base} [{suf}]"
            seen.add(text)
            sev = _pick_severity(label, rnd)
            out.append({"text": text, "types": label, "severity": sev})
            added += 1
    return out

def main() -> None:
    if hasattr(sys.stdout, "reconfigure"):
        try:
            sys.stdout.reconfigure(encoding="utf-8")
        except (OSError, ValueError, AttributeError):
            pass

    if not DATA_CSV.exists():
        raise FileNotFoundError(DATA_CSV)

    with DATA_CSV.open(encoding="utf-8") as f:
        reader = csv.DictReader(f)
        rows = list(reader)

    counts = count_label_occurrences(rows)
    print("Curent (per tip, inclusiv în mixte):")
    for k in LABELS:
        print(f"  {k}: {counts.get(k, 0)}")

    needed: Dict[str, int] = {}
    for k, tgt in TARGETS.items():
        need = max(0, tgt - counts.get(k, 0))
        needed[k] = need
        print(f"  {k}: lipsesc {need} (țintă {tgt})")

    extra = generate_missing_rows(needed)
    print(f"\nGenerat {len(extra)} rânduri noi (single-label).")

    all_rows = rows + extra
    fieldnames = ["text", "types", "severity"]
    OUT_CSV.parent.mkdir(parents=True, exist_ok=True)
    with OUT_CSV.open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=fieldnames)
        w.writeheader()
        for r in all_rows:
            w.writerow({k: r.get(k, "") for k in fieldnames})

    print(f"Salvat: {OUT_CSV} (total {len(all_rows)} rânduri)")
    print("Pentru BERT: folosește data_balanced.csv ca sursă (schimbă DATA_PATH în prepare_bert_dataset.py sau copiază peste data.csv).")

if __name__ == "__main__":
    main()
