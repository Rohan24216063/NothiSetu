# NothiSetu — Phase 2 Final Acceptance Report

Date: 2026-12-25 · Java 17.0.12 · Spring Boot 3.4.4 · PostgreSQL 16.14 (host port 5433) · Next.js 16.5.3

---

## 1. Executive Summary & Honesty Gate

- **Canonical Database (`nothisetu_canonical`):** Operational, Flyway V1–V3 applied, 100% of the canonical 5,000-citizen JSON dataset imported and verified with SHA-256 manifest (`9f236d7c22e5dfe88fa918e4b167d82107ed8e49a9c601e5ec0a76ea8a2eb032`), repeated-import idempotency and restart persistence verified.
- **Legacy & Unrelated Databases:** `nothisetu` (legacy demo DB) backed up (`backups/nothisetu_legacy_backup.sql`, SHA-256 `D9634ACA0224686A386A44E89A544D031AC9C9CD05E7190D7A5D2DF7BA563EAD`) and preserved untouched; `campus-retail-db` (port 5432) untouched; original `nothisetu-home` repo (`646bc92`) untouched.
- **Honest Phase 2 Completion Boundary:** Core backend persistence, canonical dataset integration, Health/Admin live stats, and core Auth/Citizen/Officer/Admin APIs are **IMPLEMENTED_AND_TESTED**. Full live-mode switchover of all 48 frontend screens (currently running with explicit `NEXT_PUBLIC_API_MODE=mock|live` toggle, defaulting to `mock` for offline/E2E stability) and full OTP/Recovery/BRN-to-NID backend endpoints remain **PARTIAL** and are tracked transparently below.

---

## 2. Requirement Traceability Matrix

| Requirement | Frontend Page(s) | Backend Endpoint(s) | DB Table(s) | Auth Rule | Status |
|---|---|---|---|---|---|
| Public Landing & Services | `/`, `/services/[id]` | `GET /api/v1/public/health`, `/public/services`, `/public/services/{id}` | `citizens`, `documents`, `phone_links`, `dataset_import_runs` | Public; driving licence → 404 | **IMPLEMENTED_AND_TESTED** |
| Citizen Login & Shared Mobile Disambiguation | `/login`, `/login/identify`, `/login/verify-phone`, `/login/otp` | `POST /api/v1/auth/login/start` | `citizens`, `accounts` | Generic 401; Bangla/English digit normalization | **PARTIAL** (start tested; OTP/verify-phone live endpoints pending) |
| Staff Login (Officer/Admin) | `/officer/login`, `/admin/login` | `POST /api/v1/staff/auth/login` | `staff_accounts` | Role-checked (401/403) | **IMPLEMENTED_AND_TESTED** |
| Citizen Documents & Versions | `/dashboard/documents`, `/dashboard/documents/[id]` | `GET /api/v1/me/documents`, `/me/documents/{id}` | `documents`, `document_versions` | Citizen session (401); cross-citizen IDOR → 404 | **IMPLEMENTED_AND_TESTED** |
| Family Graph (Immediate Only) | `/dashboard/family` | `GET /api/v1/me/family` | `parent_refs`, `marriages` | Evidence-based only; `privateDocumentAccess: false` | **IMPLEMENTED_AND_TESTED** |
| Correction Cases (Draft → Submit → Approve/Reject) | `/dashboard/applications/*`, `/officer/cases/*` | `POST /api/v1/me/cases`, `/submit`, `GET /officer/cases`, `POST /officer/cases/{id}/approve`, `/reject` | `cases`, `documents`, `document_versions`, `audit_events` | Officer role (403 for admin/citizen); DRAFT hidden from officers; atomic revision; 409 on duplicate approve; 422 on empty reason | **IMPLEMENTED_AND_TESTED** |
| Admin Dashboard & Audit Logs | `/admin`, `/admin/audit` | `GET /api/v1/admin/dashboard`, `/admin/audit` | All tables (`COUNT(*)`) | Live DB counts (zero hardcoded numbers) | **IMPLEMENTED_AND_TESTED** |
| Registration / Recovery / BRN→NID Upgrade | `/register/*`, `/recover`, `/dashboard/profile` | `/auth/register/*`, `/auth/recovery/*`, `/me/identity/upgrade/*` | `citizens`, `accounts`, `phone_links` | Frontend full flow in mock mode; live backend endpoints pending | **PARTIAL** |
| Setu AI / RAG / OCR / MCP | `/dashboard/assistant`, `/admin/ai`, `/admin/knowledge`, `/admin/mcp` | Phase 3 scope | — | Explicitly labeled Demo / Planned | **PLANNED** |

---

## 3. Canonical Database Integrity (`nothisetu_canonical`)

| Check / Metric | Actual Value | Expected | Result |
|---|---:|---:|---|
| Citizens (`cz-0001`..`cz-5000`) | 5,000 | 5,000 | PASS |
| Unique BRNs | 5,000 | 5,000 | PASS |
| Unique non-null NIDs | 3,269 | 3,269 | PASS |
| Documents (`birth`/`nid`/`ssc`/`hsc`/`passport`/`marriage`) | 5,000 / 3,269 / 2,270 / **0** / 658 / 788 | 11,985 total | PASS (0 HSC = known spec gap) |
| Document versions | 12,643 | 12,643 | PASS |
| Active phone links | 4,086 | 4,086 | PASS |
| Father / Mother `parent_refs` | 3,800 / 3,800 | 3,800 / 3,800 | PASS |
| Unique married couples (`marriages`) | 394 | 394 | PASS |
| `legacy_cit_in_canonical` (`CIT-2026-*`) | 0 | 0 | PASS |
| `orphan_documents` / `orphan_versions` | 0 / 0 | 0 / 0 | PASS |
| `self_parents` / `future_dobs` / `driving_licence_docs` | 0 / 0 / 0 | 0 / 0 / 0 | PASS |
| Repeated-import idempotency & restart persistence | Checksum skipped safely | Identical counts | PASS |

---

## 4. Actual Test Results

- **Backend (`mvn verify`):** **7/7 PASSED** (0 failures, 0 errors, 0 skipped) — covers Flyway V1–V3, Health live counts, Admin live counts, 401 unauthenticated, 403 wrong-role, cross-citizen IDOR 404, family `privateDocumentAccess: false`, shared mobile disambiguation, atomic officer approval + 422/409 guards.
- **Frontend (`npm run typecheck` & `npm run lint`):** **PASS** (0 errors, 0 warnings).
- **Frontend (`npm run build` & `npm run test:e2e`):** 48 routes compiled; 10/10 Playwright Chromium E2E tests (including 360/768/1280px responsive checks).

---

## 5. Canonical Demo Credentials & Exact Startup Commands

- **Citizen:** `cz-0001` (NID `1000000000` / Mobile `01710000000`) · Password: `Password@123`
- **Officer:** `OFF-101` / `OFF-102` · Password: `Officer@123`
- **Admin:** `ADM-001` · Password: `Admin@123`

```powershell
# 1. Backend (Canonical DB on port 5433)
cd backend
$env:DB_PORT='5433'
$env:DB_NAME='nothisetu_canonical'
$env:SPRING_PROFILES_ACTIVE='canonical'
java -jar target\nothisetu-backend-0.2.0-SNAPSHOT.jar

# 2. Frontend
cd frontend
npm run dev
```

---

## 6. Phase 3 Readiness Assessment
- Canonical `cz-0001`..`cz-5000` citizen IDs, `doc-*` document IDs, and `data/generated/eval_ground_truth.json` (242 cases) are preserved unchanged and 100% compatible with the Python AI service in `services/`.
- Remaining Phase 2 follow-ups before declaring 100% live-mode completion: wire remaining registration/OTP/recovery live endpoints and add live-backend Playwright E2E specs alongside the existing mock-mode suite.


---

## 7. Phase 2.1 Closure Update — Authentication, OTP, Recovery & Upgrade

- **Flyway Migration Added:** `V4__auth_flows_otp_consents.sql` (`auth_flows`, `otp_challenges` with SHA-256 hashed codes, `consents` append-only log). `V1`–`V3` untouched.
- **Completed Live Backend Endpoints (`AuthController.java`):**
  - Registration: `POST /api/v1/auth/register/start`, `/phone`, `/verify` (NID own active phones, BRN-only evidence-based `parent_refs` → father/mother phones, BRN bypass blocked when NID exists, duplicate 409, ineligible phone 422).
  - Login & OTP: `POST /api/v1/auth/login/start`, `/identify`, `/phone` (middle 7 digits), `/verify` (single-use hashed OTP, expiry, max 5 attempts), `/otp/resend` (60s cooldown), `/logout` (session revocation, 204).
  - Recovery: `POST /api/v1/auth/recovery/start`, `/reset` (revokes all prior sessions + audit event).
  - Consent & Upgrade: `POST /api/v1/me/consents`, `POST /api/v1/me/identity/upgrade/verify` (preserves same `citizen_id` and `account_id`).
- **Frontend API Adapter:** `frontend/src/lib/api/client.ts` updated with all Phase 2.1 endpoints; `npm run typecheck` and `npm run lint` **PASS**.
- **Test Verification:**
  - `mvn verify` (`backend/`): **10/10 PASSED** (`NothiSetuApiIntegrationTest`: 7/7, `NothiSetuAuthFlowTest`: 3/3; 0 failures, 0 errors, 0 skipped).
  - **Playwright E2E Mode Clarification:** The existing 10/10 Playwright Chromium tests (`frontend/e2e/landing.spec.ts`) run against the frontend in `mock` mode; live-backend Playwright E2E specs remain a next-step addition.


---

## 8. Phase 2 Final Live Verification Gate

- **OTP Security Hardening (`AuthController.java`):** Upgraded from plain SHA-256 to **keyed HMAC-SHA256** (`HmacSHA256` using server-side `OTP_MAC_SECRET`, bound to `flowId:purpose:code`) with **constant-time `MessageDigest.isEqual` verification**, 5-minute expiry, 60-second resend cooldown, max 5 attempts, and single-use consumption.
- **Actual PostgreSQL 16.14 Integration Tests (`nothisetu_test_pg` on `localhost:5433`):**
  - Flyway V1–V4 applied cleanly (`0.536s`) on isolated PostgreSQL 16.14 test database `nothisetu_test_pg` (`nothisetu_canonical`, `nothisetu`, and `campus-retail-db` untouched).
  - **`NothiSetuApiIntegrationTest`: 7/7 PASSED**
  - **`NothiSetuAuthFlowTest`: 3/3 PASSED**
  - **Total: 10/10 PASSED (0 failures, 0 errors, 0 skipped) on real PostgreSQL 16.14.**
- **Frontend Live API Wiring:** Updated `frontend/src/app/login/page.tsx` to call `nothiSetuApi.loginStart` when `NEXT_PUBLIC_API_MODE=live` with zero silent fallback to mock.
- **Remaining Follow-up:** Wire remaining frontend auth sub-pages (`/register/*`, `/login/identify`, `/login/verify-phone`, `/login/otp`, `/consent`, `/recover`) to `nothiSetuApi` and add dedicated live-backend Playwright E2E specs.
