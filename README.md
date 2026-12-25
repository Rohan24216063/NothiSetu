# NothiSetu (নথিসেতু)

Bilingual (Bengali/English), AI-assisted citizen document verification, evidence-based family intelligence, and human-authorized correction workflow platform built on a **5,000-citizen synthetic Bangladeshi dataset**.

> **Disclaimer:** NothiSetu is a prototype demonstration using strictly synthetic records (`nothisetu_canonical`). It is **not** an operational government service and does not send real SMS or connect to real national registries.

## Stack
- **Frontend:** Next.js 16.5.3 (App Router, 48 routes), React 19, TypeScript, Tailwind CSS 4, Playwright 1.66
- **Backend:** Java 17, Spring Boot 3.4.4, Flyway `V1`–`V6`, PostgreSQL 16.14 (`nothisetu_canonical`)
- **AI Service (`services/ai/`):** Python FastAPI + Uvicorn, Google Gemini (`gemini-3.1-flash-lite` + `gemini-embedding-001` 768-dim), pgvector 0.8.2 (`nothisetu_ai`), Tesseract 5.4.0 (`ben`+`eng`), Neo4j 5.26 Community (derived zero-PII family graph), Bounded Setu Action Agent & Allowlisted MCP Server

## Quick Start (Local Demo)
Copy `.env.example` to your local environment (never commit secrets), then follow [docs/NOTHISETU_DEMO_GUIDE.md](docs/NOTHISETU_DEMO_GUIDE.md):
1. `docker compose up -d postgres` (plus `--profile ai-vector up -d vector-db` and `--profile ai-graph up -d neo4j`)
2. `cd services/ai && python -m uvicorn main:app --host 127.0.0.1 --port 8090`
3. `cd backend && java -jar target/nothisetu-backend-0.2.0-SNAPSHOT.jar`
4. `cd frontend && npm run dev`

## Documentation & Reports
- [NOTHISETU_PROJECT_OVERVIEW.md](NOTHISETU_PROJECT_OVERVIEW.md)
- [DELIVERY_REPORT.md](DELIVERY_REPORT.md)
- [docs/NOTHISETU_FINAL_PROJECT_REPORT.md](docs/NOTHISETU_FINAL_PROJECT_REPORT.md)
- [docs/PHASE_5_FINAL_ACCEPTANCE_REPORT.md](docs/PHASE_5_FINAL_ACCEPTANCE_REPORT.md)
- [docs/REQUIREMENT_TRACEABILITY_MATRIX.md](docs/REQUIREMENT_TRACEABILITY_MATRIX.md)
- [docs/PHASE_5_DEPLOYMENT_GUIDE.md](docs/PHASE_5_DEPLOYMENT_GUIDE.md)
- [docs/NOTHISETU_DEMO_GUIDE.md](docs/NOTHISETU_DEMO_GUIDE.md)
- [docs/NOTHISETU_USER_MANUAL.md](docs/NOTHISETU_USER_MANUAL.md)


## Clean Checkout Setup (Reproducible Synthetic Dataset)
Because `data/generated/` is excluded from the public repository, generate the deterministic synthetic dataset (`seed=20261225`) before running Python AI evaluation or importing into PostgreSQL:
```powershell
python scripts/generate_dataset.py
python scripts/validate_dataset.py
```
See [docs/CLEAN_INSTALLATION_VERIFICATION.md](docs/CLEAN_INSTALLATION_VERIFICATION.md) and [docs/CI_RECOVERY_REPORT.md](docs/CI_RECOVERY_REPORT.md) for complete CI and clean-environment verification steps.
