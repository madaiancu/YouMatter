"""
Utilități OCR pentru extragerea textului din screenshot-uri.
Folosit doar pentru extragere text - NU pentru clasificare.
Clasificarea mesajului se face separat (ex. BERT fine-tuned în bert_predict.py).
"""

import re
import os
from typing import Optional, Tuple

try:
    from PIL import Image, ImageFilter, ImageOps
    import pytesseract
    HAS_OCR = True

    _WIN_TESSERACT = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
    _LOCAL_TESSDATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'tessdata')
    if os.name == 'nt' and os.path.isfile(_WIN_TESSERACT):
        pytesseract.pytesseract.tesseract_cmd = _WIN_TESSERACT
    if os.path.isdir(_LOCAL_TESSDATA_DIR) and any(
        name.endswith('.traineddata') for name in os.listdir(_LOCAL_TESSDATA_DIR)
    ):

        os.environ['TESSDATA_PREFIX'] = _LOCAL_TESSDATA_DIR + os.sep
except ImportError:
    HAS_OCR = False
    print("Warning: pytesseract sau Pillow nu sunt instalate. OCR nu va funcționa.")

def _resolve_ocr_language(requested: str = 'ron') -> str:
    """Folosește limba cerută dacă există în tessdata, altfel eng."""
    if not HAS_OCR:
        return requested
    try:
        langs = pytesseract.get_languages(config='')
        if requested in langs:
            return requested
        if 'eng' in langs:
            return 'eng'
    except Exception:
        pass
    return requested

def check_ocr_available() -> bool:
    """Verifică dacă OCR este disponibil."""
    if not HAS_OCR:
        return False
    try:
        pytesseract.get_tesseract_version()
        return True
    except Exception:
        return False

def preprocess_image(image: 'Image.Image') -> 'Image.Image':
    """
    Preprocesează imaginea pentru OCR mai bun.

    Args:
        image: PIL Image object

    Returns:
        Imagine preprocesată
    """

    if image.mode != 'L':
        image = image.convert('L')

    image = ImageOps.autocontrast(image)

    width, height = image.size
    if width < 800:
        scale = 800 / width
        image = image.resize((int(width * scale), int(height * scale)), Image.Resampling.LANCZOS)

    return image

def extract_text_from_image(
    image_path: str,
    language: str = 'ron'
) -> Tuple[str, bool]:
    """
    Extrage text din imagine folosind OCR.

    Args:
        image_path: Calea către imagine
        language: Limba pentru OCR (ron = română)

    Returns:
        Tuple (text_extras, success)
    """
    if not HAS_OCR:
        return "", False

    if not os.path.exists(image_path):
        return "", False

    try:

        image = Image.open(image_path)

        processed = preprocess_image(image)

        custom_config = r'--oem 3 --psm 6'

        text = pytesseract.image_to_string(
            processed,
            lang=_resolve_ocr_language(language),
            config=custom_config
        )

        return text, True

    except Exception as e:
        print(f"Eroare OCR: {e}")
        return "", False

def extract_text_from_bytes(
    image_bytes: bytes,
    language: str = 'ron'
) -> Tuple[str, bool]:
    """
    Extrage text din bytes de imagine (pentru API).

    Args:
        image_bytes: Bytes-urile imaginii
        language: Limba pentru OCR

    Returns:
        Tuple (text_extras, success)
    """
    if not HAS_OCR:
        return "", False

    try:
        from io import BytesIO
        image = Image.open(BytesIO(image_bytes))

        processed = preprocess_image(image)

        custom_config = r'--oem 3 --psm 6'
        text = pytesseract.image_to_string(
            processed,
            lang=_resolve_ocr_language(language),
            config=custom_config
        )

        return text, True

    except Exception as e:
        print(f"Eroare OCR: {e}")
        return "", False

def clean_ocr_text(text: str) -> str:
    """
    Curăță textul extras prin OCR.
    Elimină timestamp-uri, username-uri scurte, linii goale.

    Args:
        text: Textul brut din OCR

    Returns:
        Text curățat
    """
    if not text:
        return ""

    lines = text.split('\n')
    cleaned_lines = []

    timestamp_pattern = re.compile(r'^\d{1,2}:\d{2}(?::\d{2})?(?:\s*[AP]M)?$', re.IGNORECASE)
    date_pattern = re.compile(r'^\d{1,2}[./]\d{1,2}[./]\d{2,4}$')
    emoji_only_pattern = re.compile(r'^[\U0001F600-\U0001F64F\U0001F300-\U0001F5FF\U0001F680-\U0001F6FF\U0001F1E0-\U0001F1FF\s]+$')

    for line in lines:
        line = line.strip()

        if not line:
            continue

        if len(line) < 4:
            continue

        if timestamp_pattern.match(line):
            continue

        if date_pattern.match(line):
            continue

        if emoji_only_pattern.match(line):
            continue

        if ' ' not in line and len(line) < 20 and line[0] not in 'AĂBCDEFGHIÎJKLMNOPQRSȘTȚUVWXYZ':
            continue

        cleaned_lines.append(line)

    result = ' '.join(cleaned_lines)

    result = re.sub(r'\s+', ' ', result).strip()

    return result

def process_screenshot(
    image_path: str,
    language: str = 'ron'
) -> Tuple[str, bool, str]:
    """
    Pipeline complet pentru procesarea unui screenshot.

    Args:
        image_path: Calea către screenshot
        language: Limba pentru OCR

    Returns:
        Tuple (text_curat, success, raw_text)
    """

    raw_text, success = extract_text_from_image(image_path, language)

    if not success:
        return "", False, ""

    cleaned_text = clean_ocr_text(raw_text)

    if len(cleaned_text) < 10:
        return "", False, raw_text

    return cleaned_text, True, raw_text

if __name__ == '__main__':

    print("Testing OCR module...")
    print(f"OCR available: {check_ocr_available()}")

    if check_ocr_available():

        test_text = """
        12:34
        john_doe
        Esti urata si grasa
        12:35
        Nimeni nu te place
        😂😂😂
        12:36
        Ar trebui sa dispari
        """

        cleaned = clean_ocr_text(test_text)
        print(f"\nRaw text:\n{test_text}")
        print(f"\nCleaned text:\n{cleaned}")
