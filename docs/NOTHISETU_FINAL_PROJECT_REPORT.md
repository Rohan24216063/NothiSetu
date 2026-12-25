# NothiSetu — Final Project Report (Phases 1–5)

Date: 2026-12-26 · Version: `0.2.0-SNAPSHOT` (Backend) · `0.1.0` (Frontend) · `0.3.0` (AI Service)

## 1. Executive Summary
NothiSetu is a bilingual (Bengali/English), AI-assisted citizen document verification and correction platform built on a 5,000-citizen synthetic Bangladeshi dataset. Across Phases 1–5, all four portals (Public, Citizen, Officer, Admin), the Java Spring Boot authoritative backend, PostgreSQL 16.14 canonical registry, Python FastAPI AI service (Google Gemini `gemini-3.1-flash-lite` + `gemini-embedding-001` 768-dim + pgvector Hybrid RAG + Tesseract `ben`/`eng` OCR + Neo4j 5.26 evidence graph), Phase 4 bounded Setu Action agent & allowlisted MCP tool server, and Phase 5 verification/deployment-readiness suite have been implemented and verified.

> **Synthetic Data Disclaimer:** All 5,000 citizens, 11,985 documents, 12,643 document versions, 4,086 phone links, 7,600 parent references, and 394 marriages are strictly synthetic (`SHA-256: 9f236d7c22e5dfe88fa918e4b167d82107ed8e49a9c601e5ec0a76ea8a2eb032`). NothiSetu is not an operational government service.

## 2. System Architecture
```text
Browser (Next.js 16 · 48 Routes · BN/EN)
   │ HTTPS (Nginx TLS Reverse Proxy in prod)
   ▼
Spring Boot 3.4.4 (Java 17 · Authoritative Auth, Consent, RBAC, Cases, Outbox, Audit)
   ├── PostgreSQL 16.14 (nothisetu_canonical · Flyway V1–V6 · Authoritative Registry)
   └── FastAPI / Uvicorn (Internal X-Internal-AI-Key · services/ai/)
         ├── Deterministic Comparison & Normalizer (242/242 + 8/8)
         ├── Tesseract 5.4.0 OCR (ben+eng, authoritativeOverwrite=false)
         ├── Hybrid RAG → pgvector 0.8.2 (nothisetu_ai · 768-dim)
         ├── Google Gemini (gemini-3.1-flash-lite + gemini-embedding-001)
         ├── Bounded Setu Action Agent & Allowlisted MCP Server (6 tools)
         └── Neo4j 5.26 Community (Derived zero-PII evidence graph: 5000/7600/394)
```

## 3. Master Verification Summary
| Area | Evidence | Result |
|---|---|---|
| Frontend Build & 48 Routes | `npm run typecheck`, `npm run lint`, `npm run build` | **PASS (48/48 routes, 0 errors/warnings)** |
| Mock Browser E2E + Responsive + A11y | `e2e/landing.spec.ts` (360/768/1280px, keyboard, BN/EN) | **10 / 10 PASS** (`17.8s`) |
| Live Browser E2E (Auth + Portal + Setu Ask) | `e2e/live-integration.spec.ts` (3/3) + `e2e/live-setu-ask.spec.ts` (1/1) | **4 / 4 PASS** |
| Backend PostgreSQL 16.14 Integration Tests | `mvn package` on `nothisetu_test_pg` (Flyway `V1`–`V6`) | **11 / 11 PASS** (`BUILD SUCCESS`) |
| AI Comparison & Extended Evaluation | `evaluate.py` (242) + `evaluate_extended.py` (8) | **242/242 (1.0000)** · **8/8 (1.0000)** |
| Python Unit, Agent & MCP Suite | `python -m unittest discover -s services/ai -v` | **8 / 8 PASS** (`1.427s`) |
| Google Gemini Live Provider | `verify_gemini.py` (EN, BN, JSON, Function Call, 768-dim Emb) | **5 / 5 PASS** |
| Neo4j Family Graph Parity | `sync_neo4j.py` (idempotent) + Cypher check | **5,000 / 7,600 / 394 / 0 self-loops** |
| Security & Secret Scan | Repo secret scan + `npm audit --omit=dev` | **0 secrets · 0 prod vulnerabilities** |
| Backup & Isolated Restore | `pg_dump` (2.73s) → `nothisetu_restore_test` (2.02s) | **PASS (100% row & Flyway parity)** |
| Local Performance (5k Citizens) | `scripts/phase5_bench_and_rag.py` | **0% errors · p50 5.3–52.9ms (internal) · 1.43s (live Gemini)** |
| Production Deployment Config | `docker-compose.prod.yml config --quiet`, Dockerfiles, Nginx, CI | **VALIDATED (exit 0)** |

## 4. Known Limitations (Documented Honestly)
1. **HSC Dataset = 0:** The canonical dataset contains 0 HSC documents (`birth=5000, nid=3269, ssc=2270, hsc=0, passport=658, marriage=788`); no HSC records were fabricated.
2. **Scanned-PDF OCR on Windows:** Live PNG/JPEG Bengali+English OCR is verified; scanned-PDF rasterization requires Poppler (`pdf2image`) in Windows host environments (included via Linux packages in `services/ai/Dockerfile`).
3. **Header Demo Auth vs Production Cookie Hardening:** Local demo endpoints accept `X-Citizen-Id`/`X-Officer-Id` alongside session flows; production public hosting requires strict HttpOnly/Secure/SameSite cookie-only enforcement and formal penetration testing.
4. **Local Demo Only:** Not publicly deployed; no real SMS gateway or government registry integration.

## 5. Documentation Index
- [PHASE_5_TEST_PLAN.md](file:///C:/Users/Hp/OneDrive/Desktop/Nothisetu/docs/PHASE_5_TEST_PLAN.md)
- [PHASE_5_FUNCTIONAL_TEST_REPORT.md](file:///C:/Users/Hp/OneDrive/Desktop/Nothisetu/docs/PHASE_5_FUNCTIONAL_TEST_REPORT.md)
- [PHASE_5_SECURITY_AUDIT_REPORT.md](file:///C:/Users/Hp/OneDrive/Desktop/Nothisetu/docs/PHASE_5_SECURITY_AUDIT_REPORT.md)
- [PHASE_5_PERFORMANCE_TEST_REPORT.md](file:///C:/Users/Hp/OneDrive/Desktop/Nothisetu/docs/PHASE_5_PERFORMANCE_TEST_REPORT.md)
- [PHASE_5_AI_EVALUATION_REPORT.md](file:///C:/Users/Hp/OneDrive/Desktop/Nothisetu/docs/PHASE_5_AI_EVALUATION_REPORT.md)
- [PHASE_5_BACKUP_RECOVERY_REPORT.md](file:///C:/Users/Hp/OneDrive/Desktop/Nothisetu/docs/PHASE_5_BACKUP_RECOVERY_REPORT.md)
- [PHASE_5_DEPLOYMENT_GUIDE.md](file:///C:/Users/Hp/OneDrive/Desktop/Nothisetu/docs/PHASE_5_DEPLOYMENT_GUIDE.md)
- [REQUIREMENT_TRACEABILITY_MATRIX.md](file:///C:/Users/Hp/OneDrive/Desktop/Nothisetu/docs/REQUIREMENT_TRACEABILITY_MATRIX.md)
- [NOTHISETU_DEMO_GUIDE.md](file:///C:/Users/Hp/OneDrive/Desktop/Nothisetu/docs/NOTHISETU_DEMO_GUIDE.md)
- [NOTHISETU_USER_MANUAL.md](file:///C:/Users/Hp/OneDrive/Desktop/Nothisetu/docs/NOTHISETU_USER_MANUAL.md)
