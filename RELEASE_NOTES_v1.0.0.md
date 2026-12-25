# NothiSetu Release Notes — `v1.0.0` (Release Candidate — Local Verified)

Date: 2026-12-26 · Status: **Pre-Release Candidate (No Git tag, push, or public deployment executed)**

## Highlights
- **4-Portal Bilingual Frontend (48 Routes):** Next.js 16.5.3 + React 19 + Tailwind CSS 4 covering Public, Citizen, Officer, and Admin portals (`typecheck`, `lint`, `build` 48/48, `10/10` landing/a11y/responsive E2E, `4/4` live browser E2E).
- **Authoritative Backend & Canonical Registry:** Java 17 + Spring Boot 3.4.4 + PostgreSQL 16.14 (`nothisetu_canonical`, Flyway `V1`–`V6`, 5,000 synthetic citizens, 11,985 documents, 12,643 versions, 4,086 phones, 7,600 parent refs, 394 marriages).
- **Pre-Deployment Security Hardening:**
  - `SessionCookieSecurityFilter` enforcing production HTTP security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) and authoritative `NS_SESSION` HttpOnly + SameSite=Lax cookie resolution (`Secure` enabled in `docker-compose.prod.yml`, `allow-demo-header-auth=false` in prod).
  - Keyed HMAC-SHA256 OTP, BCrypt passwords, outbound PII redaction, 0 hardcoded secrets, 0 production frontend vulnerabilities.
- **Live AI, Scanned-PDF OCR, Hybrid RAG & Family Graph:**
  - Google Gemini (`gemini-3.1-flash-lite` + `gemini-embedding-001` 768-dim) + pgvector 0.8.2 (`4/4` reviewed chunks).
  - Live Tesseract 5.4.0 (`ben`+`eng`) + **`pypdfium2` scanned-PDF OCR** (`authoritativeOverwrite: false`).
  - Neo4j 5.26 Community derived zero-PII evidence graph (`5,000` / `7,600` / `394` / `0` self-loops).
  - Deterministic comparison engine (`242/242` baseline + `8/8` extended).
- **Phase 4 Workflow Automation, Bounded Agent & MCP JSON-RPC 2.0:**
  - Persistent `DRAFT`-only Setu Action (`autoSubmitted: false`), evidence request/reply cycle, transactional outbox, officer referral, atomic document revision, and MCP JSON-RPC 2.0 server (`initialize`, `tools/list`, `tools/call` on 6 allowlisted tools).

## Known Limitations
1. Canonical dataset contains `0` HSC documents (not fabricated).
2. Local host has ~1.08 GB free RAM; full multi-container Docker image builds should be executed on a staging host with ≥8 GB free RAM.
3. No real SMS gateway, government registry connection, or public hosting enabled.


## CI Recovery & Reproducibility Patch (`fix/ci-verification`)
- Enforced `@Transactional` test isolation across all 4 Spring Boot PostgreSQL integration test suites (`12/12 PASS` independent of execution order).
- Replaced `.next`-generated `LayoutProps`/`PageProps` with explicit TypeScript prop interfaces so `npm run typecheck` passes on clean checkouts without `.next/`.
- Added deterministic `python scripts/generate_dataset.py` (`seed=20261225`) and Ubuntu `tesseract-ocr` (`ben`+`eng`) setup to `.github/workflows/ci.yml`.
