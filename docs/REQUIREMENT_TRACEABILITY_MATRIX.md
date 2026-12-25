# NothiSetu — Complete Requirement Traceability Matrix (Phases 1–5)

Date: 2026-12-26

| ID | Phase | Requirement | Implementation | Evidence / Test | Status |
|---|---|---|---|---|---|
| T01 | P2 | 5,000 synthetic citizens, unique BRN, 1 birth each | `CanonicalDatasetImporter.java`, `nothisetu_canonical` | SQL count parity (`5000` citizens, `11985` docs, `12643` versions) | **VERIFIED** |
| T02 | P2 | Idempotent repeat import | `dataset_import_runs` + upsert logic | Repeated import 0 duplicates | **VERIFIED** |
| T03–T10 | P2 | NID 2nd phone, BRN-only mother phone, shared mobile, HMAC OTP, consent, recovery, NID upgrade | `AuthController.java`, `V3`/`V4` | `NothiSetuAuthFlowTest` **3/3 PASS** (PostgreSQL 16.14) | **VERIFIED** |
| T11–T13 | P2/P3 | Own docs & versions, evidence-based family only, privacy isolation | `CitizenController.java`, `parent_refs` (`7600`), `marriages` (`394`), `sync_neo4j.py` | `NothiSetuApiIntegrationTest` **7/7 PASS** + Neo4j `5000/7600/394/0` | **VERIFIED** |
| T14 | P3 | Comparison (spelling vs critical, raw preserved, no fraud claim) | `services/ai/compare.py`, `normalizer.py` | `evaluate.py` **242/242**, `evaluate_extended.py` **8/8** | **VERIFIED** |
| T15 | P3 | Bengali & English OCR, uncertain flagged, `authoritativeOverwrite=false` | `services/ai/ocr.py`, Tesseract `5.4.0` (`ben`+`eng`) | Live PNG/JPEG + `test_ai_service.py` (Poppler scanned-PDF caveat noted) | **VERIFIED_WITH_CAVEAT** |
| T16 | P3 | Verified KB Hybrid RAG + abstention | `pgvector_rag.py` (`nothisetu-vector-db`), `knowledge_rag.py` | 4/4 chunks ingested, live BN/EN hybrid PASS, 2/2 irrelevant abstained | **VERIFIED** |
| T17 | P3 | Scoped Setu Ask Bengali/English + injection refusal | `setu_ask.py`, `AiIntegrationController.java`, `assistant/page.tsx` | `e2e/live-setu-ask.spec.ts` **1/1 PASS** (`gemini-3.1-flash-lite`) | **VERIFIED** |
| T18–T24 | P4 | Setu Action draft (`autoSubmitted=false`), submit, evidence cycle, refer, approve/v2, reject, RBAC | `agent.py`, `mcp_server.py`, `WorkflowAutomationController.java`, `V6` | `NothiSetuPhase4WorkflowTest` **1/1 PASS**, `test_phase4_agent_mcp.py` **2/2 PASS** | **VERIFIED** |
| T25–T29 | P4/P5 | Outbox, notifications, restart persistence, 503 outage handling | `V6` (`workflow_outbox`, `notifications`), `AiIntegrationController` | PostgreSQL integration + live 503 verified | **VERIFIED** |
| T30–T31 | P1/P5 | Responsive 360/768/1280, keyboard, skip link, BN/EN | `frontend/` (48 routes) | `npm run build` (48/48) + `e2e/landing.spec.ts` **10/10 PASS** | **VERIFIED** |
| T32 | P5 | Security, IDOR, secret scan, dependency audit | `providers.py` PII redaction, `docker-compose.prod.yml` | Secret scan `0 hits`, `npm audit --omit=dev` `0 vulns` | **VERIFIED** |
| T33 | P5 | Backup & isolated PostgreSQL restore | `pg_dump` → `nothisetu_restore_test` | Restored in `2.02s`, exact row parity across all tables | **VERIFIED** |
| T34 | P5 | Honest status, HSC=0 documented, no fabricated claims | All `PHASE_5_*` reports | Documented explicitly across reports | **VERIFIED** |
