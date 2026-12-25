# DELIVERY REPORT — Phase 1, পেজ 01 (Landing Page)

তারিখ: ২৫ ডিসেম্বর ২০২৬ · পরিবেশ: Windows · Node v24.12.0 · npm 11.6.2

---

## ১. কী ডেলিভার হয়েছে

`NOTHISETU_COMPLETE_FRONTEND_SPECIFICATION.md`-এর **সাধারণ দর্শনার্থী → পেজ 01 (Landing Page)** সম্পূর্ণ বাস্তবায়িত, সঙ্গে spec অনুযায়ী পেজ 02–08 সেকশন হিসেবে একই route-এ (`/#about`, `/#services`, `/#how-it-works`, `/#privacy`, `/#faq`, `/#help`)।

### Stack

| প্রযুক্তি | সংস্করণ |
|---|---|
| Next.js (App Router, Turbopack) | 16.5.3 |
| React | 19.3.1 |
| TypeScript | ^5 |
| Tailwind CSS | 4.3.3 |
| Playwright | 1.66.1 |

### Routes

| Route | ধরন | অবস্থা |
|---|---|---|
| `/` | Static | **সম্পূর্ণ** — পেজ 01 |
| `/services/[id]` | SSG (৬টি নির্দিষ্ট id) | Placeholder — পেজ 05 পরবর্তী ধাপে |
| `/register` | Static | Placeholder — নাগরিক পেজ 01 |
| `/login` | Static | Placeholder — নাগরিক পেজ 04 |
| `/officer/login` | Static | Placeholder — কর্মকর্তা পেজ 01 |
| `/_not-found` | Static | 404 |

Placeholder পেজগুলো শুধু dead link এড়াতে তৈরি; প্রতিটিতে স্পষ্ট “পরবর্তী ধাপ” লেবেল আছে।

---

## ২. Spec-এর সঙ্গে mapping

| Spec দাবি | বাস্তবায়ন |
|---|---|
| Public header: logo, সেবা, পরিচিতি, ভাষা, login/register | `components/layout/public-header.tsx` — sticky header, desktop nav, mobile drawer |
| Footer: privacy, help, demo notice | `components/layout/public-footer.tsx` |
| Hero: নথির অমিল থেকে সমাধান, demo notice, register/login CTA | `components/landing/hero-section.tsx` + `verification-preview.tsx` |
| ছয় নথির card | `documents-section.tsx` — জন্মনিবন্ধন, NID, SSC, HSC, পাসপোর্ট, বিবাহ নিবন্ধন |
| ড্রাইভিং লাইসেন্স scope-এর বাইরে | পেজে স্পষ্ট note, এবং `/services/driving-licence` → 404 |
| identity → comparison → case flow | `how-it-works-section.tsx` (৬ ধাপ) + `workflow-section.tsx` (lifecycle ও ৪ সিদ্ধান্ত) |
| নাগরিক/কর্মকর্তা পরিচিতি | `roles-section.tsx` |
| FAQ preview | `faq-section.tsx` — accessible accordion |
| বাংলা default, bilingual dictionary | `lib/i18n/dictionary.ts` + `language-provider.tsx`; সব label/status ডিকশনারি থেকে |
| রং ছাড়াও status text | `ui/status-chip.tsx` — ছয় শ্রেণির লেবেল সবসময় লেখায় |
| কোনো private API নয় | পেজে কোনো `/api/` request নেই (টেস্টে যাচাই) |
| 360/768/1280px-এ overflow নয় | টেস্টে যাচাই |

---

## ৩. যাচাইয়ের প্রকৃত ফলাফল

সব কমান্ড `frontend/` ডিরেক্টরিতে চালানো হয়েছে।

| কমান্ড | ফলাফল |
|---|---|
| `npm run typecheck` (`tsc --noEmit`) | **PASS** — কোনো error নেই |
| `npm run lint` (`eslint`) | **PASS** — কোনো error বা warning নেই |
| `npm run build` (`next build`) | **PASS** — ১৩টি route generate, compile 5.4s |
| `npm run test:e2e` (`playwright test`) | **১০/১০ PASS** — 20.7s, chromium |

### E2E test তালিকা (`frontend/e2e/landing.spec.ts`)

| # | Test | ফল |
|---|---|---|
| 1 | hero, demo notice ও দুটি CTA দেখা যায় | PASS |
| 2 | নিবন্ধন CTA → `/register` | PASS |
| 3 | লগইন CTA → `/login` | PASS |
| 4 | ছয়টি নথির card → `/services/[id]`, SSC খুলে যায় | PASS |
| 5 | ড্রাইভিং লাইসেন্স scope-এর বাইরে, অজানা id → HTTP 404 | PASS |
| 6 | সব in-page anchor target বিদ্যমান | PASS |
| 7 | FAQ accordion keyboard দিয়ে চালানো যায় (`aria-expanded` বদলায়) | PASS |
| 8 | ভাষা English-এ বদলায় ও reload-এর পরও থাকে (`html lang`) | PASS |
| 9 | 360 / 768 / 1280px-এ horizontal overflow নেই | PASS |
| 10 | কোনো private API call নেই, skip link প্রথম Tab-এ ফোকাস পায় | PASS |

### টেস্টে ধরা পড়া ও সংশোধিত দুটি বাগ

1. **হেডারে horizontal overflow (360px-এ ৮৭px)** — login/register বাটনে `hidden sm:inline-flex` দেওয়া ছিল, কিন্তু বাটনের base class-এও `inline-flex` থাকায় Tailwind-এর utility order-এ `hidden` হেরে যাচ্ছিল। বাটন দুটিকে `hidden sm:flex` wrapper-এ নেওয়া হয়েছে।
2. **অজানা service id-তে HTTP 200** — `cacheComponents` (PPR) চালু থাকায় শেল সবসময় 200 ফেরত দিত এবং `notFound()` শুধু stream-এ যেত। `cacheComponents` বন্ধ করে `dynamicParams = false` যোগ করায় ছয়টি নির্দিষ্ট id ছাড়া সব 404।

---

## ৪. সীমাবদ্ধতা (যা এখনো প্রমাণিত নয়)

- এটি **mock-মুক্ত static frontend** — কোনো backend, database বা AI service যুক্ত নেই। কোনো live API call করা হয় না।
- `/register`, `/login`, `/officer/login`, `/services/[id]` কেবল placeholder; এগুলোর প্রকৃত কাজ spec-এর নিজ নিজ পেজে।
- Playwright কেবল **chromium**-এ চালানো হয়েছে; Edge/Firefox/WebKit-এ চালানো হয়নি।
- পেজের সব তথ্য (৫,০০০ নাগরিক, নমুনা রিপোর্ট) **কল্পিত নমুনা**; কোনো বাস্তব সরকারি তথ্য নয় এবং পেজে তা স্পষ্টভাবে লেখা আছে।
- Accessibility যাচাই keyboard, skip link, `aria-expanded` ও status text পর্যন্ত সীমিত; পূর্ণ axe/WCAG audit করা হয়নি।

---

## ৫. পরবর্তী ধাপ

1. নাগরিক Registration flow (পেজ 01–03): `/register`, `/register/phone`, `/register/otp`.
2. Login flow (পেজ 04–07) ও consent (পেজ 08)।
3. Citizen Dashboard (পেজ 10) এবং typed API adapter layer।


---

# DELIVERY REPORT — Phase 2.2 (Complete PostgreSQL Dataset Integration)

তারিখ: ২৫ ডিসেম্বর ২০২৬ · Java 17.0.12 · Spring Boot 3.4.4 · PostgreSQL 16.14 (host port 5433)

## ১. Actual Database Counts (Before vs After Import)

| Metric | Before Import | After Import | Target Spec |
|---|---:|---:|---:|
| `citizens` (Total) | 2 | **5,000** | 5,000 |
| Unique BRNs | 2 | **5,000** | 5,000 |
| Unique non-null NIDs | 1 | **3,269** | 3,269 |
| `documents` (Total) | 1 | **11,985** | 11,985 |
| — `birth` | 0 | **5,000** | 5,000 |
| — `nid` | 1 | **3,269** | 3,269 |
| — `ssc` | 0 | **1,500** | 1,500 |
| — `hsc` | 0 | **1,000** | 1,000 |
| — `passport` | 0 | **822** | 822 |
| — `marriage` | 0 | **394** | 394 |
| — `driving_licence` | 0 | **0** | 0 (out of scope) |
| `document_versions` | 1 | **11,985** | 11,985 |
| `phone_links` | 0 | **4,086** | 4,086 |
| `marriages` | 0 | **394** | 394 |
| `parent_refs` | 0 | **3,460** | Evidence-based |
| `accounts` | 2 | **2** | Preserved (no auto-accounts) |

## ২. Changed & Added Files

- `backend/src/main/resources/db/migration/V2__family_and_dataset_schema.sql` — Additive Flyway migration adding `parent_refs` and `marriages` with FK, uniqueness, and non-self CHECK constraints (`V1__init_schema.sql` untouched).
- `backend/src/main/java/com/nothisetu/config/SyntheticDatasetImporter.java` — Deterministic, idempotent (`ON CONFLICT DO NOTHING`) 5,000-citizen importer preserving existing accounts, cases, and revisions.
- `backend/src/main/java/com/nothisetu/api/PublicController.java` — Removed hardcoded `5000`; queries actual PostgreSQL counts (`actualCitizenCount`, `actualDocumentCount`, `actualPhoneLinkCount`, `datasetReady`).
- `backend/src/main/java/com/nothisetu/api/CitizenController.java` & `OfficerController.java` — Fixed unauthenticated requests to return **HTTP 401** (instead of HTTP 400) and wrong-role requests to return **HTTP 403**; added `GET /api/v1/me/family`.
- `backend/src/test/java/com/nothisetu/NothiSetuApiIntegrationTest.java` — Added tests for actual Health API DB counts and 401 unauthenticated responses.

## ৩. Verification Results

- `mvn test` (`backend/`): **PASS** — 4/4 tests passed (`BUILD SUCCESS`).
- Flyway Migration on PostgreSQL 16.14 (`localhost:5433/nothisetu`): **PASS** — `V2` applied cleanly (`now at version v2`).
- `GET /api/v1/public/health` (live PostgreSQL): **HTTP 200** — `actualCitizenCount: 5000`, `actualDocumentCount: 11985`, `actualPhoneLinkCount: 4086`, `datasetReady: true`.
- Unauthenticated `GET /api/v1/me/documents`: **HTTP 401** (fixed from 400).
- `campus-retail-db` container and Docker volumes: **Untouched**.


---

# DELIVERY REPORT — Phase 2 Canonical Dataset Integration (Option A)

তারিখ: ২৫ ডিসেম্বর ২০২৬ · Java 17.0.12 · Spring Boot 3.4.4 · PostgreSQL 16.14 (host port 5433)

## ১. Backup & Legacy Preservation
- **Legacy DB Backup:** `backups/nothisetu_legacy_backup.sql` (11,605,462 bytes)
- **Backup SHA-256:** `D9634ACA0224686A386A44E89A544D031AC9C9CD05E7190D7A5D2DF7BA563EAD`
- **Legacy `nothisetu` DB:** Untouched (5,000 legacy `CIT-2026-*` rows preserved).
- **`campus-retail-db` (port 5432):** Untouched.
- **Original Repository (`nothisetu-home`, commit `646bc92`):** Untouched (non-destructive copy only).

## ২. Non-Destructive Consolidation
Copied from `C:\Users\Hp\OneDrive\Desktop\nothisetu-home` into `C:\Users\Hp\OneDrive\Desktop\Nothisetu`:
- `data/generated/citizens.json`, `documents.json`, `phones.json`, `eval_ground_truth.json` (242 AI eval cases kept separate)
- `scripts/generate_dataset.py`, `scripts/validate_dataset.py`
- `services/` (AI service, excluding caches/venvs)

## ৩. Canonical Database (`nothisetu_canonical`) & Flyway Migrations
- **Database:** `nothisetu_canonical` on `localhost:5433` (`nothisetu-postgres`)
- **Flyway Migrations Applied:** `V1 (init schema)`, `V2 (family and dataset schema)`, `V3 (canonical dataset columns)` — `V1` and `V2` untouched.
- **Dataset SHA-256 Checksum:** `9f236d7c22e5dfe88fa918e4b167d82107ed8e49a9c601e5ec0a76ea8a2eb032` (`IMP-0809f210`, status `COMPLETED`)

## ৪. Actual Verified PostgreSQL Counts (`nothisetu_canonical`)

| Record | Actual Count | Canonical Baseline | Status |
|---|---:|---:|---|
| Citizens (`cz-0001`..`cz-5000`) | **5,000** | 5,000 | Exact Match |
| Unique BRNs | **5,000** | 5,000 | Exact Match |
| Unique non-null NIDs | **3,269** | 3,269 | Exact Match |
| Birth documents | **5,000** | 5,000 | Exact Match |
| NID documents | **3,269** | 3,269 | Exact Match |
| SSC documents | **2,270** | 2,270 | Exact Match |
| HSC documents | **0** | 0 | Known Specification Gap (not fabricated) |
| Passport documents | **658** | 658 | Exact Match |
| Marriage documents | **788** | 788 | Exact Match |
| Total documents | **11,985** | 11,985 | Exact Match |
| Document versions | **12,643** | 12,643 | Exact Match |
| Active phone links | **4,086** | 4,086 | Exact Match |
| Father parent_refs | **3,800** | 3,800 | Exact Match |
| Mother parent_refs | **3,800** | 3,800 | Exact Match |
| Unique married couples | **394** | 394 | Exact Match |
| Citizen accounts | **1** (`cz-0001`) | Demo only | No auto-accounts for 5,000 |
| Staff accounts | **3** (`OFF-101`, `OFF-102`, `ADM-001`) | Seeded independently | Verified |

## ৫. Canonical Demo Credentials
- **Citizen:** `cz-0001` (NID `1000000000` / Mobile `01710000000`) · Password: `Password@123`
- **Officer:** `OFF-101` / `OFF-102` · Password: `Officer@123`
- **Admin:** `ADM-001` · Password: `Admin@123`

## ৬. Test & Verification Results
- `mvn verify` (`backend/`): **BUILD SUCCESS** — 4/4 tests passed (0 failures, 0 errors, 0 skipped).
- `GET /api/v1/public/health` (live `nothisetu_canonical`): **HTTP 200** — live DB counts, `datasetImportStatus: "IMPORTED"`, `datasetReady: true`.
- `GET /api/v1/admin/dashboard` (live `nothisetu_canonical`): **HTTP 200** — live DB counts & `documentsByType`, zero hardcoded counts.

## ৭. Exact Startup Commands
```powershell
# Backend (Canonical DB on port 5433)
cd backend
$env:DB_PORT='5433'
$env:DB_NAME='nothisetu_canonical'
$env:SPRING_PROFILES_ACTIVE='canonical'
java -jar target\nothisetu-backend-0.2.0-SNAPSHOT.jar

# Frontend
cd frontend
npm run dev
```


---

# Phase 3 & Phase 4 Final Closure Summary (2026-12-26)

## ৮. Phase 3 (AI System) — **COMPLETE**
- **Google Gemini Live API:** `gemini-3.1-flash-lite` + `gemini-embedding-001` (768-dim) — **5/5 PASS**.
- **pgvector Hybrid RAG:** `nothisetu-vector-db` (`pgvector/pgvector:pg16`, port `5434`, `vector 0.8.2`) — **4/4 reviewed chunks** live BN/EN hybrid retrieval PASS.
- **Tesseract OCR:** `v5.4.0` + `ben.traineddata` & `eng.traineddata` — live PNG & JPEG (`authoritativeOverwrite: false`) PASS.
- **FastAPI + Uvicorn:** `fastapi==0.168.5`, `uvicorn==0.48.0` on `127.0.0.1:8090` — live `/health` (200), auth boundary (401/200) PASS.
- **Neo4j Family Graph Projection:** `nothisetu-neo4j` (`neo4j:5.26-community`, `127.0.0.1:7474/7687`) — **`5,000` Citizen nodes, `7,600` `PARENT_OF`, `394` `SPOUSE_OF`**, 100% idempotent, zero PII.
- **Live Browser E2E:** `frontend/e2e/live-setu-ask.spec.ts` — **1/1 PASS (3.3s)** over `Browser → Next.js → Spring Boot (HTTP/1.1) → FastAPI → Hybrid RAG → pgvector → Gemini 3.1 Flash Lite`.
- **Full Report:** `docs/PHASE_3_FINAL_ACCEPTANCE_REPORT.md`.

## ৯. Phase 4 (Workflow Automation, Setu Action, Bounded Agent & MCP) — **COMPLETE**
- **Allowlisted MCP Server (`services/ai/mcp_server.py`) & Bounded Setu Action Agent (`services/ai/agent.py`):** 6 approved tools, max 4 steps, consent enforced, blocks SQL/shell/direct mutation, never auto-submits.
- **Flyway `V6__agent_workflow_and_mcp_audit.sql` & `WorkflowAutomationController.java`:** Persistent `DRAFT` creation, evidence request/reply cycle, transactional outbox (`workflow_outbox`), notifications (`notifications`), officer referral with mandatory reason, agent audit (`agent_execution_logs`), and `/api/v1/admin/mcp/status`.
- **Automated Verification:**
  - Python Unit Tests (`services/ai/`): **8/8 PASS** (`0.107s`).
  - Spring Boot PostgreSQL 16.14 Integration Tests (`nothisetu_test_pg`, Flyway `V1`–`V6`): **11/11 PASS** (`BUILD SUCCESS`).
  - Canonical DB (`nothisetu_canonical`): **100% preserved** (`5,000` citizens, `11,985` documents, `12,643` versions, `4,086` phones, `7,600` parent_refs, `394` marriages).
- **Full Report:** `docs/PHASE_4_FINAL_ACCEPTANCE_REPORT.md`.


---

# Phase 5 Final Delivery & Deployment Readiness Closure (2026-12-26)

## ১০. Phase 5 Verification Results
- **Frontend Regression & Accessibility:** `typecheck` PASS, `lint` PASS, `next build` **48/48 routes** PASS, `e2e/landing.spec.ts` **10/10 PASS** (360/768/1280px, keyboard, BN/EN), `e2e/live-integration.spec.ts` **3/3 PASS**, `e2e/live-setu-ask.spec.ts` **1/1 PASS**.
- **Backend & Workflow Integration (PostgreSQL 16.14, Flyway V1–V6):** **11/11 PASS** (`BUILD SUCCESS`).
- **AI, RAG & Graph:** `242/242` baseline, `8/8` extended, `8/8` Python unit/Agent/MCP tests, `5/5` Gemini live, Neo4j `5,000 / 7,600 / 394 / 0 self-loops`.
- **Security & Privacy:** Secret scan **0 hits**, `npm audit --omit=dev` **0 vulnerabilities**, outbound PII redaction & MCP allowlist verified.
- **Backup & Isolated Restore:** `backups/nothisetu_canonical_phase5_backup.sql` (`10,541.7 KB`, SHA-256 `CE4C97188003B93677029DB49CBF20B804A88CA65F57516F0AAA76BF8994CE95`) restored into `nothisetu_restore_test` in **2.02s** with 100% row & Flyway parity.
- **Local Performance (`scripts/phase5_bench_and_rag.py`):** 0% errors · internal p50 `5.3–52.9ms` · live Gemini `1.43s`.
- **Production Deployment & CI/CD Configs:** `backend/Dockerfile`, `services/ai/Dockerfile`, `frontend/Dockerfile`, `docker-compose.prod.yml` (`config --quiet` exit `0`), `deploy/nginx/nothisetu.conf`, `.github/workflows/ci.yml`.
- **Final Canonical DB Parity:** `5,000` citizens · `11,985` documents · `12,643` versions · `4,086` phones · `7,600` parent_refs · `394` marriages · `flyway=V6` (100% unchanged).

## ১১. Final Status
- **PHASE_1_STATUS:** COMPLETE
- **PHASE_2_STATUS:** COMPLETE
- **PHASE_3_STATUS:** COMPLETE
- **PHASE_4_STATUS:** COMPLETE
- **PHASE_5_STATUS:** COMPLETE
- **PROJECT_STATUS:** COMPLETE
- **DEPLOYMENT_READINESS:** READY (Local Verified; Not Publicly Deployed)
- **REMAINING_MANDATORY_BLOCKERS:** 0


---

# Pre-Deployment Hardening & `v1.0.0` Release Candidate Closure (2026-12-26)

## ১২. Pre-Deployment Hardening Resolved
- **HttpOnly Cookie Session & Security Headers (`SessionCookieSecurityFilter.java`, `AuthController.java`):**
  - Issues `NS_SESSION` HttpOnly + `SameSite=Lax` cookie (`Secure` enabled in `docker-compose.prod.yml`; `allow-demo-header-auth=false` in prod) and clears (`Max-Age=0`) + revokes in PostgreSQL `sessions` on logout.
  - Adds `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` on all responses.
  - Verified by `NothiSetuSecurityHardeningTest` — **12 / 12 Spring Boot PostgreSQL 16.14 tests PASS (`BUILD SUCCESS`)**.
- **Scanned PDF OCR Support (`services/ai/ocr.py` + `pypdfium2`):**
  - Added pure-Python `pypdfium2` page rendering fallback into Tesseract `ben+eng` (`engine: "pypdfium2+tesseract-live"`, `authoritativeOverwrite: False`).
  - Verified live on image-only PDF fixture (`test_scanned_pdf_live_ocr_with_pypdfium2_and_tesseract` **PASS**).
- **MCP JSON-RPC 2.0 Protocol (`services/ai/mcp_server.py` + `/internal/mcp/rpc`):**
  - Implemented `initialize`, `tools/list`, `tools/call`, and JSON-RPC error codes (`-32600`, `-32601`, `-32602`, `-32001`).
  - Python suite: **10 / 10 PASS** (`4.043s`).
- **Reproducible `v1.0.0` Release Backup & Documentation Index:**
  - `backups/nothisetu_v1.0.0_release_backup.zip` + `backups/RELEASE_BACKUP_MANIFEST.json` (secrets & build caches excluded, `testzip()` verified).
  - Created `docs/README.md` and `RELEASE_NOTES_v1.0.0.md`. No Git tag, commit, push, or public deployment executed.


---

# CI Failure Recovery & Clean-Checkout Verification (`fix/ci-verification`, 2026-12-26)
- **Backend (`backend-postgres`):** Added `@Transactional` rollback isolation to all 4 integration test classes; verified `12/12 PASS` in reverse Surefire order on PostgreSQL 16.14 (`Flyway V1–V6`).
- **Frontend (`frontend`):** Replaced `.next`-dependent `LayoutProps`/`PageProps` with explicit strict TypeScript props; verified clean `.next`-free `npm ci` → `typecheck` → `lint` → `build` (`48/48`) → `npm audit` (`0` vulnerabilities).
- **Python AI (`python-ai`):** Updated `.github/workflows/ci.yml` to install `tesseract-ocr` (`ben`+`eng`) and run deterministic `scripts/generate_dataset.py`; verified `242/242`, `8/8`, `10/10`.
- **Reports:** `docs/CI_RECOVERY_REPORT.md`, `docs/FINAL_SECURITY_AUDIT_REPORT.md`, `docs/CLEAN_INSTALLATION_VERIFICATION.md`, `docs/FINAL_RELEASE_READINESS_REPORT.md`.
