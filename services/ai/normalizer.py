"""Phase 3.3 — Bengali and English Normalization Service.
Always preserves raw values; returns normalized text and explicit transformation log.
Never assumes transliterated names refer to the same person without human review.
"""
import re
import unicodedata
from typing import Dict, List

BN_DIGITS = str.maketrans("০১২৩৪৫৬৭৮৯", "0123456789")
HONORIFICS = re.compile(r"^(md\.?|mst\.?|mr\.?|mrs\.?|ms\.?|dr\.?|মোঃ|মোছাঃ)\s+", re.IGNORECASE)
PUNCTUATION = re.compile(r"[.,;:'\"`()\[\]{}]")
DATE_DMY = re.compile(r"^(\d{2})[/-](\d{2})[/-](\d{4})$")
DATE_YMD = re.compile(r"^(\d{4})[/-](\d{2})[/-](\d{2})$")


def normalize_text(raw: str, strip_titles: bool = False) -> Dict[str, object]:
    original = raw or ""
    steps: List[str] = []

    val = unicodedata.normalize("NFC", original)
    if val != original:
        steps.append("unicode_nfc")

    translated = val.translate(BN_DIGITS)
    if translated != val:
        steps.append("bn_to_en_digits")
        val = translated

    cleaned = re.sub(r"\s+", " ", val).strip()
    if cleaned != val:
        steps.append("whitespace_collapse")
        val = cleaned

    lowered = val.lower()
    if lowered != val:
        steps.append("lowercase")
        val = lowered

    if strip_titles:
        no_title = HONORIFICS.sub("", val).strip()
        if no_title != val:
            steps.append("honorific_stripped")
            val = no_title

    no_punct = PUNCTUATION.sub("", val).strip()
    if no_punct != val:
        steps.append("punctuation_stripped")
        val = no_punct

    return {
        "raw": original,
        "normalized": val,
        "transformations": steps,
    }


def normalize_date(raw: str) -> Dict[str, object]:
    original = (raw or "").strip()
    digits = original.translate(BN_DIGITS)

    m_ymd = DATE_YMD.match(digits)
    if m_ymd:
        return {"raw": original, "normalized": f"{m_ymd.group(1)}-{m_ymd.group(2)}-{m_ymd.group(3)}", "valid": True}

    m_dmy = DATE_DMY.match(digits)
    if m_dmy:
        day, month, year = int(m_dmy.group(1)), int(m_dmy.group(2)), int(m_dmy.group(3))
        if 1 <= month <= 12 and 1 <= day <= 31:
            return {"raw": original, "normalized": f"{year:04d}-{month:02d}-{day:02d}", "valid": True}

    return {"raw": original, "normalized": None, "valid": False, "reason": "ambiguous_or_invalid_date"}
