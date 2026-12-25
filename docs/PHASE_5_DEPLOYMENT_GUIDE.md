# NothiSetu — Phase 5 Production Deployment & Operations Guide

Date: 2026-12-26 · Status: **DEPLOYMENT_READINESS: READY (Local Verified; Not Publicly Deployed)**

## 1. Deployment Artifacts Created
- [backend/Dockerfile](file:///C:/Users/Hp/OneDrive/Desktop/Nothisetu/backend/Dockerfile) — Multi-stage Java 17 Spring Boot JAR build, non-root user, `/api/v1/public/health` healthcheck.
- [services/ai/Dockerfile](file:///C:/Users/Hp/OneDrive/Desktop/Nothisetu/services/ai/Dockerfile) — Python 3.12-slim + Tesseract (`ben`+`eng`) + pinned `requirements.txt` + Uvicorn (`--workers 2`), non-root user.
- [frontend/Dockerfile](file:///C:/Users/Hp/OneDrive/Desktop/Nothisetu/frontend/Dockerfile) — Multi-stage Node 22-alpine Next.js production build, non-root user.
- [docker-compose.prod.yml](file:///C:/Users/Hp/OneDrive/Desktop/Nothisetu/docker-compose.prod.yml) — Hardened private-network Compose (validated via `docker compose -f docker-compose.prod.yml config --quiet`, exit `0`).
- [deploy/nginx/nothisetu.conf](file:///C:/Users/Hp/OneDrive/Desktop/Nothisetu/deploy/nginx/nothisetu.conf) — TLS 1.2/1.3 reverse proxy with HSTS, `X-Frame-Options: DENY`, `nosniff`, and `/api/` routing.
- [.github/workflows/ci.yml](file:///C:/Users/Hp/OneDrive/Desktop/Nothisetu/.github/workflows/ci.yml) — Automated CI for Frontend, Python AI (242+8+unit), and Backend PostgreSQL 16 (Flyway V1–V6); no auto-deploy.

## 2. Network & Secret Security Rules
- `postgres`, `vector-db`, `neo4j`, and `ai-service` have **no public host ports** in `docker-compose.prod.yml`; only `nginx` (`80`/`443`) faces clients.
- All secrets (`DB_PASSWORD`, `VECTOR_DB_PASSWORD`, `NEO4J_AUTH`, `SESSION_SECRET`, `OTP_MAC_SECRET`, `AI_INTERNAL_KEY`, `GEMINI_API_KEY`) must be injected via host environment or secret manager — never committed to Git.

## 3. Startup & Rollback Runbook
```powershell
# Validate Compose config with local env vars set
docker compose -f docker-compose.prod.yml config --quiet

# Start full stack (only upon explicit owner approval)
docker compose -f docker-compose.prod.yml up -d --build
```
- **Migrations:** Flyway `V1`–`V6` run automatically on Spring Boot startup before traffic is served. Never edit applied migrations.
- **Rollback:** Stop `backend`/`frontend`, restore pre-release `pg_dump` backup (`PHASE_5_BACKUP_RECOVERY_REPORT.md`), redeploy previous container tag, and re-sync derived `neo4j` (`sync_neo4j.py`) and `pgvector` (`pgvector_rag.py`).
