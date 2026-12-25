"""Phase 3.2 — Document OCR & Field Extraction (Live Tesseract + pypdf + Fixture Adapter).
Validates file type/size, preserves raw OCR output separate from authoritative records,
and flags low-confidence/unreadable documents for human review.
"""
import hashlib
import io
from pathlib import Path
from typing import Any, Dict, List

from providers import find_tesseract_cmd

ALLOWED_MIMES = {"application/pdf", "image/png", "image/jpeg"}
MAX_FILE_BYTES = 5 * 1024 * 1024  # 5 MB
EXTRACTION_VERSION = "ocr-tesseract-0.3.2"


def validate_upload(mime_type: str, size_bytes: int) -> Dict[str, Any]:
    if mime_type not in ALLOWED_MIMES:
        return {"valid": False, "code": "UNSUPPORTED_MEDIA_TYPE", "allowed": sorted(ALLOWED_MIMES)}
    if size_bytes <= 0 or size_bytes > MAX_FILE_BYTES:
        return {"valid": False, "code": "INVALID_FILE_SIZE", "maxBytes": MAX_FILE_BYTES}
    return {"valid": True}


def extract_live_ocr(document_type: str, mime_type: str, raw_bytes: bytes, lang: str = "eng") -> Dict[str, Any]:
    """Runs actual Tesseract OCR on PNG/JPEG or pypdf text extraction on PDF."""
    check = validate_upload(mime_type, len(raw_bytes))
    if not check["valid"]:
        return {"status": "REJECTED", **check}

    checksum = hashlib.sha256(raw_bytes).hexdigest()

    if mime_type == "application/pdf":
        from pypdf import PdfReader
        reader = PdfReader(io.BytesIO(raw_bytes))
        pages_text = [p.extract_text() or "" for p in reader.pages]
        raw_text = "\n".join(pages_text).strip()
        if raw_text:
            return {
                "status": "EXTRACTED_CANDIDATE",
                "engine": "pypdf-live",
                "extractionVersion": EXTRACTION_VERSION,
                "sourceChecksum": checksum,
                "documentType": document_type,
                "rawText": raw_text,
                "pageCount": len(reader.pages),
                "authoritativeOverwrite": False,
            }
        # Scanned PDF fallback: render pages via pypdfium2 and run Tesseract OCR (ben+eng)
        tess_cmd = find_tesseract_cmd()
        if tess_cmd:
            try:
                import pypdfium2 as pdfium
                import pytesseract

                pytesseract.pytesseract.tesseract_cmd = tess_cmd
                tessdata_dir = Path(__file__).parent / "tessdata"
                config = f"--tessdata-dir {tessdata_dir.as_posix()}" if tessdata_dir.exists() else ""
                pdf = pdfium.PdfDocument(raw_bytes)
                ocr_pages: List[str] = []
                for idx in range(len(pdf)):
                    pil_img = pdf[idx].render(scale=2.0).to_pil()
                    ocr_pages.append(pytesseract.image_to_string(pil_img, lang=lang, config=config).strip())
                pdf.close()
                scanned_text = "\n".join(t for t in ocr_pages if t).strip()
                return {
                    "status": "EXTRACTED_CANDIDATE" if scanned_text else "REVIEW_REQUIRED",
                    "engine": "pypdfium2+tesseract-live",
                    "lang": lang,
                    "extractionVersion": EXTRACTION_VERSION,
                    "sourceChecksum": checksum,
                    "documentType": document_type,
                    "rawText": scanned_text,
                    "pageCount": len(reader.pages),
                    "authoritativeOverwrite": False,
                }
            except Exception as exc:
                return {
                    "status": "REVIEW_REQUIRED",
                    "engine": "pypdfium2-error",
                    "error": type(exc).__name__,
                    "extractionVersion": EXTRACTION_VERSION,
                    "sourceChecksum": checksum,
                    "documentType": document_type,
                    "rawText": "",
                    "pageCount": len(reader.pages),
                    "authoritativeOverwrite": False,
                }
        return {
            "status": "REVIEW_REQUIRED",
            "engine": "pypdf-live",
            "extractionVersion": EXTRACTION_VERSION,
            "sourceChecksum": checksum,
            "documentType": document_type,
            "rawText": "",
            "pageCount": len(reader.pages),
            "authoritativeOverwrite": False,
        }

    tess_cmd = find_tesseract_cmd()
    if not tess_cmd:
        return {
            "status": "REVIEW_REQUIRED",
            "engine": "tesseract-not-installed",
            "extractionVersion": EXTRACTION_VERSION,
            "sourceChecksum": checksum,
            "documentType": document_type,
            "rawText": "",
            "authoritativeOverwrite": False,
        }

    import pytesseract
    from PIL import Image

    pytesseract.pytesseract.tesseract_cmd = tess_cmd
    img = Image.open(io.BytesIO(raw_bytes))
    tessdata_dir = Path(__file__).parent / "tessdata"
    config = f"--tessdata-dir {tessdata_dir.as_posix()}" if tessdata_dir.exists() else ""
    raw_text = pytesseract.image_to_string(img, lang=lang, config=config).strip()
    return {
        "status": "EXTRACTED_CANDIDATE" if raw_text else "REVIEW_REQUIRED",
        "engine": "tesseract-live",
        "lang": lang,
        "extractionVersion": EXTRACTION_VERSION,
        "sourceChecksum": checksum,
        "documentType": document_type,
        "rawText": raw_text,
        "authoritativeOverwrite": False,
    }


def extract_fields_from_fixture(
    document_type: str,
    mime_type: str,
    raw_bytes: bytes,
    synthetic_text: str | None = None,
) -> Dict[str, Any]:
    check = validate_upload(mime_type, len(raw_bytes))
    if not check["valid"]:
        return {"status": "REJECTED", **check}

    checksum = hashlib.sha256(raw_bytes).hexdigest()

    if not synthetic_text or not synthetic_text.strip():
        return {
            "status": "REVIEW_REQUIRED",
            "engine": "tesseract-adapter-planned",
            "extractionVersion": EXTRACTION_VERSION,
            "sourceChecksum": checksum,
            "documentType": document_type,
            "fields": [],
            "reason": "No live OCR text extracted; manual officer review required.",
        }

    fields: List[Dict[str, Any]] = []
    for line in synthetic_text.splitlines():
        if ":" in line:
            k, v = line.split(":", 1)
            val = v.strip()
            conf = 0.92 if len(val) >= 3 else 0.45
            fields.append({
                "documentType": document_type,
                "fieldKey": k.strip().lower(),
                "rawText": val,
                "pageIndex": 0,
                "bbox": [0, 0, 100, 20],
                "confidence": conf,
                "reviewStatus": "REVIEW_REQUIRED" if conf < 0.75 else "CANDIDATE",
            })

    return {
        "status": "EXTRACTED_CANDIDATE",
        "engine": "synthetic-ocr-fixture-adapter",
        "extractionVersion": EXTRACTION_VERSION,
        "sourceChecksum": checksum,
        "documentType": document_type,
        "fields": fields,
        "authoritativeOverwrite": False,
    }
