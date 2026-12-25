# NothiSetu — Phase 3 Environment Audit (Stage A)

Date: 2026-12-25 · Read-only audit (zero packages installed, zero containers/volumes modified)

## 1. Hardware & OS
- **OS:** Microsoft Windows 11 Pro (`10.0.26300`)
- **CPU:** AMD Ryzen 7 PRO 4750U with Radeon Graphics (16 logical processors)
- **RAM:** 15.33 GB total / **1.78 GB currently free** (memory-constrained while Docker + IDE are active)
- **GPU:** AMD Radeon Integrated Graphics (0.50 GB VRAM — CPU-only LLM inference)
- **Disk (`C:`):** 85.88 GB free / 376.31 GB total

## 2. Runtimes, Package Managers & Ports
- **Java:** 17.0.12 LTS · **Maven:** 3.9.11
- **Python:** 3.14.0 (`pip` available; `PIL`, `pypdf`, `uvicorn` installed; `fastapi`, `pytesseract`, `sentence_transformers`, `openai` missing)
- **Windows Package Managers:** `winget` available (`choco`, `scoop` not installed)
- **Docker:** 29.3.1 (`CPUs=16`, `MemTotal=7.42 GB`)
- **Running Containers:** `nothisetu-postgres` (port `5433`, healthy), `campus-retail-db` (port `5432`, healthy)
- **Ports Checked:** `5434` (**AVAILABLE**), `8090` (**AVAILABLE**), `11434` (**AVAILABLE**)
- **Tesseract OCR:** Not installed (`where.exe tesseract` → not found)
- **Ollama:** Not installed (`where.exe ollama` → not found)
- **pgvector in `nothisetu-postgres`:** Not available (`0 rows` in `pg_available_extensions`)
