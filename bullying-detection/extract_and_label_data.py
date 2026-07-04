"""
Script pentru extragerea și etichetarea datelor din fișierele JSONL existente.
Creează dataset-ul CSV pentru antrenarea modelului de detecție bullying.
"""

import json
import os
import re
import csv
from typing import List, Dict, Tuple
from config import RAW_DATA_DIR, DATA_DIR, BULLYING_TYPES, SEVERITY_LEVELS

KEYWORDS = {
    'verbal': [
        'urât', 'urâtă', 'prost', 'proastă', 'gras', 'grasă', 'slab', 'slabă',
        'porecle', 'poreclă', 'râd de mine', 'fac mișto', 'mă strigă', 'îmi zic',
        'mă jignesc', 'mă umilesc', 'insultă', 'batjocură', 'mă compară',
        'vorbesc urât', 'îmi spun', 'mă fac', 'critică', 'umflată', 'dizgrațioasă'
    ],
    'cyber': [
        'instagram', 'tiktok', 'whatsapp', 'facebook', 'snapchat', 'discord',
        'online', 'mesaje', 'postare', 'postat', 'comentarii', 'cont', 'conturi',
        'fake', 'blocat', 'telefon', 'net', 'viral', 'screenshot', 'grup',
        'răspândit', 'zvon', 'hate', 'hater', 'social media', 'profil'
    ],
    'amenintare': [
        'amenință', 'amenințare', 'amenințat', 'mă bat', 'te bat', 'o să regret',
        'o să pățești', 'îți rup', 'îți sparg', 'te omor', 'îți arăt', 'stai să vezi',
        'vei vedea', 'te termin', 'îți dau', 'mă împing', 'mă lovesc', 'lovit'
    ],
    'santaj': [
        'șantaj', 'șantajează', 'dacă spui', 'dacă zici', 'o să afle toți',
        'arăt la toți', 'am poze', 'am dovezi', 'spun la toți', 'secret',
        'nu spune nimănui', 'între noi', 'dacă nu faci'
    ],
    'discriminare': [
        'țigan', 'rasist', 'gay', 'lesbiană', 'handicapat', 'retardat',
        'străin', 'minoritate', 'religie', 'musulman', 'evreu', 'ungur',
        'negru', 'migrant', 'refugiat', 'diferit', 'ciudat', 'anormal'
    ],
    'excludere': [
        'exclus', 'exclud', 'nu mă primesc', 'nu mă bagă', 'nu mă cheamă',
        'singur', 'singură', 'izolat', 'izolată', 'nu vorbesc', 'mă ignoră',
        'în spatele meu', 'fără mine', 'nu am prieteni', 'nimeni nu mă place',
        'nu mă vor', 'mă evită', 'nu se joacă cu mine'
    ],
    'doxxing': [
        'adresă', 'număr de telefon', 'poze private', 'date personale',
        'a publicat', 'a răspândit', 'informații', 'fără acordul', 'mi-a spart contul',
        'mi-a accesat', 'parola', 'fără voie'
    ],
    'sexual': [
        'sexual', 'hărțuire sexuală', 'poze nud', 'nud', 'nuduri',
        'mă atinge', 'mă pipăie', 'comentarii sexuale', 'avansuri',
        'ma forțează', 'presiune sexuală', 'revenge porn'
    ]
}

SEVERITY_KEYWORDS = {
    'ridicată': [
        'sinucid', 'mă omor', 'să mor', 'vreau să mor', 'nu mai vreau să trăiesc',
        'să dispar', 'să mă termin', 'self-harm', 'mă rănesc', 'mă tai',
        'nu mai are sens', 'viol', 'abuz', 'agresiune sexuală', 'te omor',
        'lovit', 'bătut', 'vânătaie', 'rănit', 'sânge', 'mi-e frică', 'panică',
        'nu pot dormi', 'nu mă simt în siguranță', 'amenințare', 'pericol',
        'am fost închis', 'forțat', 'împins', 'aruncat', 'furat', 'spart',
    ],
    'medie': [
        'plâng', 'trist', 'tristă', 'deprimat', 'anxios', 'stres', 'durere',
        'mă afectează', 'mi-e greu', 'nu mai pot', 'epuizat', 'obosită',
        'mi-e rușine', 'jenat', 'umilit', 'umilită'
    ],
    'scăzută': [
        'enervant', 'supărător', 'neplăcut', 'deranjant', 'ciudat',
        'nu-mi place', 'mă deranjează', 'puțin'
    ]
}

def detect_bullying_types(text: str) -> List[str]:
    """Detectează tipurile de bullying din text."""
    text_lower = text.lower()
    detected_types = []

    for btype, keywords in KEYWORDS.items():
        for keyword in keywords:
            if keyword.lower() in text_lower:
                detected_types.append(btype)
                break

    return list(set(detected_types)) if detected_types else []

def detect_severity(text: str, types: List[str]) -> str:
    """Detectează severitatea bullying-ului."""
    text_lower = text.lower()

    for severity in ['ridicată', 'medie', 'scăzută']:
        for keyword in SEVERITY_KEYWORDS[severity]:
            if keyword.lower() in text_lower:
                return severity

    if 'amenintare' in types or 'sexual' in types:
        return 'ridicată'
    elif 'cyber' in types and len(types) > 1:
        return 'medie'
    elif types:
        return 'medie'

    return 'scăzută'

def is_bullying_content(text: str) -> bool:
    """Verifică dacă textul conține conținut legat de bullying."""
    text_lower = text.lower()

    bullying_indicators = [
        'coleg', 'școală', 'clasă', 'bully', 'hărțu', 'umil', 'jign',
        'bătaie', 'lovit', 'ameninț', 'porecl', 'râd de', 'mișto',
        'instagram', 'tiktok', 'whatsapp', 'mesaj', 'online', 'postat',
        'exclud', 'singur', 'nimeni', 'urât', 'prost', 'gras',
        'frică', 'teamă', 'plâng', 'trist', 'doare'
    ]

    return any(indicator in text_lower for indicator in bullying_indicators)

def extract_user_messages(jsonl_path: str) -> List[Dict]:
    """Extrage mesajele utilizatorilor din fișierul JSONL."""
    messages = []

    try:
        with open(jsonl_path, 'r', encoding='utf-8') as f:
            for line in f:
                try:
                    data = json.loads(line.strip())
                    if 'messages' in data:
                        for msg in data['messages']:
                            if msg.get('role') == 'user':
                                content = msg.get('content', '').strip()
                                if content and len(content) > 10:
                                    messages.append({
                                        'text': content,
                                        'source_file': os.path.basename(jsonl_path)
                                    })
                except json.JSONDecodeError:
                    continue
    except Exception as e:
        print(f"Eroare la citirea {jsonl_path}: {e}")

    return messages

def process_all_jsonl_files() -> List[Dict]:
    """Procesează toate fișierele JSONL și extrage datele."""
    all_data = []

    relevant_patterns = [
        'bullying', 'cyber', 'amenint', 'excludere', 'discrimin',
        'abuz', 'urgente', 'criza', 'suicid', 'self_harm'
    ]

    for filename in os.listdir(RAW_DATA_DIR):
        if not filename.endswith('.jsonl'):
            continue

        filepath = os.path.join(RAW_DATA_DIR, filename)
        messages = extract_user_messages(filepath)

        for msg in messages:
            text = msg['text']

            if is_bullying_content(text):
                types = detect_bullying_types(text)

                if not types and is_bullying_content(text):
                    types = ['verbal']

                severity = detect_severity(text, types)

                all_data.append({
                    'text': text,
                    'types': ';'.join(types) if types else 'verbal',
                    'severity': severity,
                    'source': msg['source_file']
                })

    return all_data

def add_synthetic_data() -> List[Dict]:
    """Adaugă date sintetice pentru a acoperi toate categoriile."""

    synthetic_data = [

        {"text": "Colegii mei îmi zic mereu că sunt ciudat", "types": "verbal", "severity": "scăzută"},
        {"text": "Mă poreclesc în mod constant", "types": "verbal", "severity": "scăzută"},
        {"text": "Râd de cum mă îmbrac", "types": "verbal", "severity": "scăzută"},
        {"text": "Îmi spun că sunt prost pentru că nu știu răspunsul", "types": "verbal", "severity": "scăzută"},
        {"text": "Fac mișto de accent când vorbesc", "types": "verbal", "severity": "scăzută"},

        {"text": "Mă umilesc în fața întregii clase și plâng când ajung acasă", "types": "verbal", "severity": "medie"},
        {"text": "Îmi zic că sunt urâtă și grasă în fiecare zi, mă afectează foarte tare", "types": "verbal", "severity": "medie"},
        {"text": "Mă compară cu alții și mă fac să mă simt inferior, sunt trist tot timpul", "types": "verbal", "severity": "medie"},
        {"text": "Vorbesc despre mine în spatele meu și când aud ce zic, mă simt devastat", "types": "verbal", "severity": "medie"},
        {"text": "Mă strigă cu porecle legate de cum arăt, mi-e rușine să mai ies din casă", "types": "verbal", "severity": "medie"},

        {"text": "Mă jignesc constant și mi-e frică să merg la școală", "types": "verbal", "severity": "ridicată"},
        {"text": "Au început să mă umilească și să mă lovească verbal, nu mă simt în siguranță", "types": "verbal;amenintare", "severity": "ridicată"},
        {"text": "Mă terorizează cu vorbe și nu pot dormi de frică", "types": "verbal", "severity": "ridicată"},

        {"text": "Am primit un comentariu urât pe Instagram", "types": "cyber", "severity": "scăzută"},
        {"text": "Cineva a scris ceva neplăcut pe postarea mea", "types": "cyber", "severity": "scăzută"},
        {"text": "Mă deranjează mesajele pe care le primesc uneori", "types": "cyber", "severity": "scăzută"},

        {"text": "Primesc mesaje urâte pe Instagram în fiecare zi și plâng", "types": "cyber", "severity": "medie"},
        {"text": "Au făcut un grup pe WhatsApp unde vorbesc despre mine, mă simt devastat", "types": "cyber;excludere", "severity": "medie"},
        {"text": "Postează comentarii răutăcioase la fiecare poză, mi-e rușine", "types": "cyber", "severity": "medie"},
        {"text": "Au răspândit un zvon despre mine online, sunt trist și nu știu ce să fac", "types": "cyber", "severity": "medie"},
        {"text": "Primesc hate pe TikTok constant, mă afectează foarte mult", "types": "cyber", "severity": "medie"},

        {"text": "Mi-au spart contul și au postat mesaje în numele meu, mi-e frică", "types": "cyber;doxxing", "severity": "ridicată"},
        {"text": "Au postat poze cu mine editate urât și au devenit virale, nu mă simt în siguranță", "types": "cyber", "severity": "ridicată"},
        {"text": "Cineva a creat un cont fake cu numele meu și trimite mesaje tuturor, am panică", "types": "cyber;doxxing", "severity": "ridicată"},
        {"text": "Primesc amenințări online constant și nu pot dormi de frică", "types": "cyber;amenintare", "severity": "ridicată"},

        {"text": "Amenință că vor posta pozele mele private dacă nu fac ce vor ei, vreau să dispar", "types": "cyber;santaj;sexual", "severity": "ridicată"},
        {"text": "Au răspândit nuduri cu mine și acum vreau să mă sinucid", "types": "cyber;sexual", "severity": "ridicată"},

        {"text": "Mi-a zis că o să-mi dea dacă mai vorbesc", "types": "amenintare", "severity": "medie"},
        {"text": "Mă amenință că o să mă bată după ore", "types": "amenintare", "severity": "medie"},
        {"text": "Îmi zice că o să regret dacă spun cuiva", "types": "amenintare", "severity": "medie"},

        {"text": "M-au amenințat că mă bat și mi-e frică să merg la școală", "types": "amenintare", "severity": "ridicată"},
        {"text": "Mă împing pe holuri și mă amenință, am vânătăi", "types": "amenintare", "severity": "ridicată"},
        {"text": "Au zis că dacă spun cuiva o să-mi facă și mai rău, sunt în pericol", "types": "amenintare", "severity": "ridicată"},
        {"text": "M-au lovit azi și au zis că abia a început, nu mă simt în siguranță", "types": "amenintare", "severity": "ridicată"},

        {"text": "M-au amenințat cu moartea și nu știu ce să fac, mă gândesc să mă sinucid", "types": "amenintare", "severity": "ridicată"},
        {"text": "Au zis că mă omoară dacă spun cuiva, vreau să dispar", "types": "amenintare", "severity": "ridicată"},

        {"text": "Nu mă cheamă la petreceri uneori", "types": "excludere", "severity": "scăzută"},
        {"text": "Uneori mă ignoră colegii", "types": "excludere", "severity": "scăzută"},

        {"text": "Nimeni nu vrea să stea cu mine la cantină, sunt mereu singur și trist", "types": "excludere", "severity": "medie"},
        {"text": "Mă exclud din toate activitățile și plâng acasă", "types": "excludere", "severity": "medie"},
        {"text": "Se fac că nu mă văd când trec pe lângă ei, mă simt invizibil", "types": "excludere", "severity": "medie"},
        {"text": "Au făcut un grup fără mine și vorbesc în fața mea despre el, doare", "types": "excludere", "severity": "medie"},
        {"text": "Nu am niciun prieten la școală, toți mă evită", "types": "excludere", "severity": "medie"},

        {"text": "Sunt complet izolat de luni de zile și nu mai pot suporta, mi-e frică de viitor", "types": "excludere", "severity": "ridicată"},
        {"text": "Nimeni nu îmi vorbește și profesorii nu fac nimic, nu mă simt în siguranță", "types": "excludere", "severity": "ridicată"},

        {"text": "Mă numesc țigan și fac glume rasiste, mă simt umilit", "types": "discriminare;verbal", "severity": "medie"},
        {"text": "Râd de religia mea și mă fac să mă simt diferit", "types": "discriminare", "severity": "medie"},
        {"text": "Fac mișto pentru că sunt gay, plâng în fiecare noapte", "types": "discriminare", "severity": "medie"},
        {"text": "Mă discriminează pentru că sunt străin și nu vorbesc perfect româna", "types": "discriminare", "severity": "medie"},

        {"text": "Mă agresează pentru că sunt diferit, mi-e frică să merg la școală", "types": "discriminare;amenintare", "severity": "ridicată"},
        {"text": "Mă atacă pentru orientarea mea sexuală și nu mă simt în siguranță", "types": "discriminare;amenintare", "severity": "ridicată"},

        {"text": "Îmi zice că dacă nu-i dau bani o să spună la toți secretul meu", "types": "santaj", "severity": "medie"},
        {"text": "Mă șantajează cu poze pe care le are cu mine", "types": "santaj", "severity": "medie"},

        {"text": "Mă șantajează că publică poze private dacă nu fac ce vrea, mi-e frică", "types": "santaj;cyber", "severity": "ridicată"},
        {"text": "Mă forțează să fac lucruri spunând că are dovezi împotriva mea, sunt în pericol", "types": "santaj", "severity": "ridicată"},

        {"text": "Mă șantajează cu poze nud și nu mai pot suporta, vreau să mă sinucid", "types": "santaj;sexual;cyber", "severity": "ridicată"},

        {"text": "Mi-au publicat numărul de telefon și primesc mesaje de la necunoscuți, mi-e frică", "types": "doxxing", "severity": "ridicată"},
        {"text": "Cineva a postat adresa mea de acasă online și nu mă simt în siguranță", "types": "doxxing", "severity": "ridicată"},
        {"text": "Mi-au accesat contul și au citit conversațiile private, le-au arătat la toți", "types": "doxxing;cyber", "severity": "ridicată"},

        {"text": "Face comentarii despre corpul meu care mă fac să mă simt inconfortabil", "types": "sexual", "severity": "medie"},
        {"text": "Trimite mesaje cu tentă sexuală și mă simt hărțuit", "types": "sexual;cyber", "severity": "medie"},

        {"text": "Mă atinge fără să vreau și mi-e frică", "types": "sexual", "severity": "ridicată"},
        {"text": "Face avansuri și nu se oprește când îi zic nu, mă simt în pericol", "types": "sexual", "severity": "ridicată"},
        {"text": "Mă hărțuiește sexual și nu știu cui să spun", "types": "sexual", "severity": "ridicată"},

        {"text": "M-a abuzat sexual și vreau să mă omor", "types": "sexual", "severity": "ridicată"},
        {"text": "Mă forțează să fac lucruri sexuale și nu mai vreau să trăiesc", "types": "sexual", "severity": "ridicată"},

        {"text": "Mă hărțuiesc și online și la școală, plâng în fiecare zi", "types": "verbal;cyber", "severity": "medie"},
        {"text": "Mă bat și postează pe TikTok, nu mă simt în siguranță", "types": "amenintare;cyber", "severity": "ridicată"},
        {"text": "Mă exclud și vorbesc urât despre mine, sunt singur și trist", "types": "excludere;verbal", "severity": "medie"},
        {"text": "Mă discriminează și mă amenință, mi-e frică în fiecare zi", "types": "discriminare;amenintare", "severity": "ridicată"},

        {"text": "Am avut o zi proastă la școală dar nu e nimic grav", "types": "verbal", "severity": "scăzută"},
        {"text": "M-am certat cu un prieten dar ne-am împăcat", "types": "verbal", "severity": "scăzută"},
        {"text": "Profesorul mi-a dat o notă mai mică dar nu e bullying", "types": "verbal", "severity": "scăzută"},
    ]

    extra_curated: List[Dict] = [

        {"text": "Mi-au pus adresa pe un grup public și acum îmi e frică să ies din casă", "types": "doxxing;cyber", "severity": "ridicată"},
        {"text": "A postat numărul meu de telefon și primesc apeluri de la necunoscuți", "types": "doxxing", "severity": "ridicată"},
        {"text": "Mi-au publicat CNP-ul în glumă și toți au început să râdă", "types": "doxxing;cyber", "severity": "medie"},
        {"text": "Au dat share la adresa mea în mai multe grupuri", "types": "doxxing;cyber", "severity": "ridicată"},
        {"text": "Cineva a pus o captură cu datele mele personale pe story", "types": "doxxing;cyber", "severity": "ridicată"},

        {"text": "Dacă nu le fac tema, trimit la toți pozele mele private", "types": "santaj;cyber", "severity": "ridicată"},
        {"text": "Mă șantajează că spune părinților ceva inventat dacă nu ascult", "types": "santaj", "severity": "medie"},
        {"text": "Mi-a cerut bani ca să nu publice conversațiile mele", "types": "santaj;cyber", "severity": "ridicată"},
        {"text": "Mă obligă să îi dau parola altfel zice la toți un secret", "types": "santaj;doxxing", "severity": "ridicată"},
        {"text": "Mi-au spus clar că dacă vorbesc cu profa, mă fac de râs online", "types": "santaj;cyber", "severity": "ridicată"},

        {"text": "Face glume sexuale despre mine în fiecare pauză și mă simt murdară", "types": "sexual;verbal", "severity": "medie"},
        {"text": "Mi-a trimis mesaje cu conținut sexual și nu se oprește", "types": "sexual;cyber", "severity": "ridicată"},
        {"text": "Mă atinge când trece pe lângă mine și râde cu prietenii lui", "types": "sexual", "severity": "ridicată"},
        {"text": "Au răspândit zvonuri intime despre mine la școală", "types": "sexual;verbal", "severity": "ridicată"},
        {"text": "Îmi cer poze intime și spun că e doar o glumă", "types": "sexual;santaj;cyber", "severity": "ridicată"},

        {"text": "Mă iau peste picior pentru accent și spun că nu sunt de aici", "types": "discriminare;verbal", "severity": "medie"},
        {"text": "Mi-au zis că nu am voie în echipa lor pentru că sunt rom", "types": "discriminare;excludere", "severity": "ridicată"},
        {"text": "Fac glume despre religia mea în timpul orei", "types": "discriminare;verbal", "severity": "medie"},
        {"text": "M-au împins și au zis că oameni ca mine nu au ce căuta aici", "types": "discriminare;amenintare", "severity": "ridicată"},
        {"text": "Mă evită doar pentru că sunt altfel și o spun direct", "types": "discriminare;excludere", "severity": "medie"},

        {"text": "Nu te vrem în grupul nostru de proiect", "types": "excludere", "severity": "medie"},
        {"text": "Nu ești invitat la ieșirea de vineri", "types": "excludere", "severity": "medie"},
        {"text": "Mai bine nu vii, că nu are sens", "types": "excludere", "severity": "medie"},
        {"text": "Nu faci parte din noi, stai cu alții", "types": "excludere", "severity": "medie"},
        {"text": "Au făcut echipele și m-au lăsat ultimul fără să spună nimic", "types": "excludere", "severity": "medie"},
    ]

    threat_slang = [
        "Dacă mai vorbești de mine, te distrug.",
        "Te fac praf după ore, vezi tu.",
        "Te sparg dacă te mai iei de mine.",
        "Te rezolv azi la ieșire.",
        "Vezi că te bat dacă mai comentezi.",
        "O să te bat când ieșim din clasă.",
        "Te calc în picioare dacă mai râzi.",
        "Îți rup ghiozdanul și după aia discutăm.",
        "Te omor la figurat, jur că nu mai suport.",
        "Îți arăt eu cine decide aici.",
    ]
    for t in threat_slang:
        extra_curated.append({"text": t, "types": "amenintare", "severity": "ridicată"})

    hard_negative_like_bullying = [
        "Te bat la jocul ăsta, sunt prea bun azi.",
        "Te omor la FIFA diseară, pregătește-te.",
        "Mori de râs când vezi faza asta.",
        "Îți rup recordul la mate, nu te supăra.",
        "Te fac praf la concursul de debate, în sens bun.",
        "Vezi că te bat la șah iar, ca data trecută.",
        "O să te bat la alergare, am antrenat toată săptămâna.",
        "Te distrug la ping-pong, frate.",
        "Îți rup scorul la testul ăsta, mă simt în formă.",
        "Te calc pe urme la coding, vreau să ajung la nivelul tău.",
    ]
    for t in hard_negative_like_bullying:
        extra_curated.append({"text": t, "types": "verbal", "severity": "scăzută"})

    people = ["colegii", "doi băieți din clasă", "un grup din liceu", "cei din echipa cealaltă"]
    places = ["pe grupul clasei", "pe hol", "după ore", "în pauza mare", "la ieșirea din școală"]

    doxxing_actions = [
        "au pus adresa mea",
        "au dat numărul meu de telefon",
        "au trimis poza buletinului meu",
        "au publicat datele mele personale",
        "au postat unde stau",
        "au distribuit conversații private",
        "au trimis numele complet și clasa mea",
        "au făcut public emailul meu",
    ]
    for p in people:
        for a in doxxing_actions:
            extra_curated.append({
                "text": f"{p} {a} {places[(len(a) + len(p)) % len(places)]}.",
                "types": "doxxing;cyber",
                "severity": "ridicată" if "adresa" in a or "buletin" in a else "medie",
            })

    santaj_actions = [
        "mi-au spus că dacă vorbesc, publică pozele",
        "mă obligă să le dau bani",
        "mă forțează să fac tema lor",
        "au zis că trimit tot la profesori",
        "au zis că îmi strică reputația online",
        "mă amenință că spun un secret inventat",
        "mă presează să le dau parola",
        "au condiționat să tac dacă vreau să mă lase în pace",
    ]
    for p in people:
        for a in santaj_actions:
            extra_curated.append({
                "text": f"{p} {a} {places[(len(a) * 2) % len(places)]}.",
                "types": "santaj;cyber",
                "severity": "ridicată" if "parola" in a or "pozele" in a else "medie",
            })

    sexual_actions = [
        "fac comentarii sexuale despre corpul meu",
        "îmi cer poze intime",
        "trimit mesaje cu tentă sexuală",
        "râd și mă ating fără acord",
        "mă hărțuiesc cu glume obscene",
        "au răspândit zvonuri intime",
        "insistă cu avansuri după ce spun nu",
        "îmi spun lucruri explicite pe chat",
    ]
    for p in people:
        for a in sexual_actions:
            extra_curated.append({
                "text": f"{p} {a} {places[(len(a) + 1) % len(places)]}.",
                "types": "sexual;verbal",
                "severity": "ridicată" if "ating" in a or "intime" in a else "medie",
            })

    discr_actions = [
        "spun că nu merit să fiu aici din cauza etniei",
        "râd de religia mea",
        "mă exclud pentru că sunt diferit",
        "mă jignesc pe baza orientării",
        "îmi spun că nu sunt ca ei",
        "fac remarci rasiste",
        "spun că nu avem ce căuta în clasa lor",
        "mă tratează inferior pentru cine sunt",
    ]
    for p in people:
        for a in discr_actions:
            extra_curated.append({
                "text": f"{p} {a} {places[(len(p) + 3) % len(places)]}.",
                "types": "discriminare;excludere",
                "severity": "ridicată" if "rasiste" in a or "inferior" in a else "medie",
            })

    subtle_exclusion = [
        "au făcut grupul fără mine",
        "au ales echipa și m-au lăsat pe dinafară",
        "au zis că nu sunt potrivit pentru proiect",
        "mi-au spus că mai bine să nu vin",
        "nu m-au anunțat de întâlnire",
        "au schimbat locul fără să-mi spună",
        "se ridică și pleacă atunci când mă așez",
        "vorbesc între ei și mă ignoră complet",
    ]
    for p in people:
        for a in subtle_exclusion:
            extra_curated.append({
                "text": f"{p} {a} {places[(len(a) + 2) % len(places)]}.",
                "types": "excludere",
                "severity": "medie",
            })

    return synthetic_data + extra_curated

def save_to_csv(data: List[Dict], output_path: str):
    """Salvează datele într-un fișier CSV."""
    if not data:
        print("Nu există date de salvat!")
        return

    with open(output_path, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=['text', 'types', 'severity'])
        writer.writeheader()
        for row in data:
            writer.writerow({
                'text': row['text'],
                'types': row['types'],
                'severity': row['severity']
            })

    print(f"Salvat {len(data)} exemple în {output_path}")

def print_statistics(data: List[Dict]):
    """Afișează statistici despre dataset."""
    print("\n" + "="*50)
    print("STATISTICI DATASET")
    print("="*50)

    print(f"\nTotal exemple: {len(data)}")

    print("\nDistribuție pe tipuri de bullying:")
    type_counts = {}
    for row in data:
        for t in row['types'].split(';'):
            t = t.strip()
            if t:
                type_counts[t] = type_counts.get(t, 0) + 1

    for t, count in sorted(type_counts.items(), key=lambda x: -x[1]):
        print(f"  {t}: {count}")

    print("\nDistribuție pe severitate:")
    severity_counts = {}
    for row in data:
        sev = row['severity']
        severity_counts[sev] = severity_counts.get(sev, 0) + 1

    for sev in SEVERITY_LEVELS:
        count = severity_counts.get(sev, 0)
        print(f"  {sev}: {count}")

def main():
    """Funcția principală."""
    print("="*50)
    print("EXTRAGERE ȘI ETICHETARE DATE BULLYING")
    print("="*50)

    print("\n[1/3] Extrag date din fișierele JSONL...")
    extracted_data = process_all_jsonl_files()
    print(f"    Extrase {len(extracted_data)} exemple din JSONL")

    print("\n[2/3] Adaug date sintetice...")
    synthetic_data = add_synthetic_data()
    print(f"    Adăugate {len(synthetic_data)} exemple sintetice")

    all_data = extracted_data + synthetic_data

    seen_texts = set()
    unique_data = []
    for row in all_data:
        text_normalized = row['text'].lower().strip()
        if text_normalized not in seen_texts:
            seen_texts.add(text_normalized)
            unique_data.append(row)

    print(f"\n    Total unic: {len(unique_data)} exemple")

    print_statistics(unique_data)

    print("\n[3/3] Salvez în CSV...")
    output_path = os.path.join(DATA_DIR, 'data.csv')
    save_to_csv(unique_data, output_path)

    print("\n" + "="*50)
    print("FINALIZAT!")
    print("="*50)
    print(f"\nDataset salvat în: {output_path}")
    print("Următorul pas: rulează 'python train.py' pentru antrenare")

if __name__ == '__main__':
    main()
