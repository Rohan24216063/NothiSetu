"""Deterministic document-field comparison engine (Phase 3 foundation).
Preserves raw values, normalizes Bangla/English digits, whitespace, and honorifics.
Flags possible mismatches only — NEVER alleges fraud or makes official decisions.
"""
import re
from typing import Dict

BN_DIGITS = str.maketrans("০১২৩৪৫৬৭৮৯", "0123456789")
HONORIFICS = re.compile(r"^(md\.?|mst\.?|mr\.?|mrs\.?|মোঃ|মোছাঃ)\s+", re.IGNORECASE)


def normalize(value: str) -> str:
    s = (value or "").translate(BN_DIGITS).strip()
    s = re.sub(r"\s+", " ", s)
    return s.lower()


def strip_honorific(value: str) -> str:
    return HONORIFICS.sub("", normalize(value)).strip()


def compare_values(field: str, value_a: str, value_b: str) -> Dict[str, str]:
    raw_a = value_a or ""
    raw_b = value_b or ""
    if not raw_a.strip() or not raw_b.strip():
        return {
            "field": field,
            "raw_a": raw_a,
            "raw_b": raw_b,
            "label": "incomplete",
            "reason": "One or both values are missing; cannot confirm match.",
        }
    na, nb = normalize(raw_a), normalize(raw_b)
    if na == nb:
        return {
            "field": field,
            "raw_a": raw_a,
            "raw_b": raw_b,
            "label": "consistent",
            "reason": "Values match after digit/whitespace normalization.",
        }
    if field in ("name", "father", "mother") and strip_honorific(raw_a) == strip_honorific(raw_b):
        return {
            "field": field,
            "raw_a": raw_a,
            "raw_b": raw_b,
            "label": "spelling",
            "reason": "Honorific/prefix variation only. Human review recommended if official records require exact match.",
        }
    return {
        "field": field,
        "raw_a": raw_a,
        "raw_b": raw_b,
        "label": "critical_mismatch",
        "reason": "Substantive difference detected. Flagged for human review — this is NOT fraud or a final decision.",
    }
