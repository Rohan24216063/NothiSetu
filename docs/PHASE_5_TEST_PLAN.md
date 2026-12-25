# NothiSetu — Phase 5 Test Plan

Date: 2026-12-26 · Environment: Windows 11 Pro · Java 17.0.12 · Spring Boot 3.4.4 · Python 3.14.0 · Next.js 16.5.3 · PostgreSQL 16.14 · pgvector 0.8.2 · Neo4j 5.26 Community

## 1. Objectives & Scope
Validate Phases 1–4 end-to-end against `NOTHISETU_PHASE_5_TESTING_DEPLOYMENT_SPECIFICATION.md` (`T01`–`T34`) without modifying canonical citizen records (`nothisetu_canonical`), legacy DB (`nothisetu`), `campus-retail-db`, or `nothisetu-home`.

## 2. Test Environments & Isolation
| Layer | Target | Isolation Rule |
|---|---|---|
| Canonical Registry (Read/Live E2E) | `nothisetu_canonical` (`localhost:5433`) | Preserved at 5,000 citizens / 11,985 docs / 12,643 versions |
| Mutation & Workflow Integration Tests | `nothisetu_test_pg` (`localhost:5433`) | Fresh Flyway `V1`–`V6` per run; isolated synthetic seeds |
| Backup & Restore Verification | `nothisetu_restore_test` (`localhost:5433`) | Created from `pg_dump`, verified, then dropped |
| Vector Knowledge Store | `nothisetu-vector-db` (`127.0.0.1:5434`, `nothisetu_ai`) | 4 reviewed demo chunks (`vector(768)`) |
| Family Graph Projection | `nothisetu-neo4j` (`127.0.0.1:7474/7687`) | Derived `citizen_id`-only projection (zero PII) |

## 3. Execution Order & Gate Criteria
1. Baseline Integrity & Resource Audit (`nothisetu_canonical`, `nothisetu`, Docker stats).
2. AI & Graph Suite: 242-case baseline, 8-case extended eval, 8 Python unit tests, labeled RAG eval, Neo4j consistency.
3. Backup & Isolated Restore (`pg_dump` → `nothisetu_restore_test` → row/Flyway parity).
4. Security, Privacy, Secret Scan & `npm audit --omit=dev`.
5. Controlled Local Performance Benchmarks (`scripts/phase5_bench_and_rag.py`) separating internal latency from live Gemini API latency.
6. Frontend & Live Browser E2E (`typecheck`, `lint`, `build` 48 routes, mock Playwright 10/10, live Setu Ask Playwright 1/1).
7. Production Deployment & CI/CD Validation (`docker-compose.prod.yml config`, Dockerfiles, Nginx TLS template, `.github/workflows/ci.yml`).
8. Final Canonical Integrity Re-Verification (baseline == final).
