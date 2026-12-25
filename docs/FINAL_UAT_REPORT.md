# NothiSetu `v1.0.0` — Final Browser Acceptance Testing (UAT) Report

Date: 2026-12-26 · Stack: Live `http://localhost:3000` → `http://localhost:8080` → `http://127.0.0.1:8090` → PostgreSQL `5433` (`nothisetu_canonical`) + pgvector `5434` + Neo4j `7687` + Google Gemini (`gemini-3.1-flash-lite`)

## 1. Executive UAT Summary
- **Playwright Live UAT Suite (`frontend/e2e/final-uat.spec.ts`):** **4 / 4 PASSED (`55.0s`, Chromium)** against the already-running local live stack (`E2E_PORT=3000`).
- **Routes Verified Live:** **46 / 46 PASS** (`0` uncaught page errors, `0` HTTP 5xx responses, `0` horizontal overflow across `360px`, `768px`, and `1280px`).
- **Visual Evidence:** **28 screenshots** saved in `screenshots/final-uat/` (`360px`, `768px`, `1280px`) + machine-readable `screenshots/final-uat/route-results.json`.
- **Canonical Dataset Preserved:** `nothisetu_canonical` (`5,000` citizens, `11,985` docs, `12,643` versions, `4,086` phones, `7,600` parent_refs, `394` marriages, `flyway=V6`) untouched.

## 2. Scenario-by-Scenario UAT Results
| Scenario | Execution Mode | Result | Evidence |
|---|---|---|---|
| Public Website, 6 Service Cards, `driving-licence` 404, BN↔EN Switch | Live Browser (`localhost:3000`) | **PASS** | `final-uat.spec.ts` Test 1 (`13.0s`) + `01-landing-{360,768,1280}.png` |
| Auth Routes (`/login`, `/register`, `/recover`, `/consent`) | Live Browser (`localhost:3000`) | **PASS** | `final-uat.spec.ts` Test 1 + `02-login-{360,768,1280}.png` |
| Citizen Live Login (`cz-0001`), HttpOnly Cookie Session & Logout | Live Browser + Live API Smoke | **PASS** | `final-uat.spec.ts` Test 2 + `NothiSetuSecurityHardeningTest` (`12/12` PG) + live smoke (`httpOnly=True`, `cookieDocs=200`, `logout=204`) |
| Citizen Dashboard, Documents, Family, Verification, Applications, Notifications, Settings | Live Browser (`localhost:3000`) | **PASS** | `final-uat.spec.ts` Test 2 (`11/11` routes) + screenshots `03`–`06` |
| Live Setu Ask (Bengali + English + Citations + Prompt Injection Refusal) | Live Browser → Spring Boot → FastAPI → Gemini | **PASS** | `final-uat.spec.ts` Test 2 (`mode=gemini-live`, `sourceRefs>0`, injection `refused=true`) |
| Setu Action Draft UI & Explicit Confirmation Boundary | Live Browser + PostgreSQL Workflow Test | **PASS** | `07-setu-action-draft-1280.png` + `NothiSetuPhase4WorkflowTest` (`autoSubmitted=false`) |
| Complete Citizen → Officer Correction Lifecycle (Evidence, Reply, Refer, Approve v2, Reject, Audit) | Isolated PostgreSQL 16.14 (`nothisetu_test_pg`) | **PASS** | `NothiSetuPhase4WorkflowTest` + `NothiSetuApiIntegrationTest` (`12/12` PASS; canonical citizens preserved) |
| Officer Portal (5 routes) & Admin Portal (13 routes) | Live Browser (`localhost:3000`) | **PASS** | `final-uat.spec.ts` Tests 3 & 4 + screenshots `08`–`10` |
| Live MCP JSON-RPC 2.0 Protocol (`initialize`, `tools/list`, `tools/call`, unauthorized block) | Live FastAPI (`127.0.0.1:8090/internal/mcp/rpc`) | **PASS** | `final-uat.spec.ts` Test 4 (`protocolVersion=2024-11-05`, `6` tools, `drop_table` → `-32602`) |

## 3. Honest Caveats & Non-Blocking Observations
- **Citizen portal console warning (`consoleErrors: 2`):** Minor non-fatal React/Next.js nested-anchor console notice inside the portal sidebar (`0` page errors, `0` 5xx responses, zero functional impact). Logged in `FINAL_BUG_FIX_REPORT.md`.
- **Dynamic `[id]` sub-routes** (`/dashboard/documents/[id]`, `/officer/cases/[id]`, etc.) are verified via production `next build` (`48/48`) and API integration tests; live browser mutation of canonical citizen documents was intentionally avoided to preserve `nothisetu_canonical`.
- **Local Stack Status:** All 3 application servers (`3000`, `8080`, `8090`) and 3 Docker databases (`5433`, `5434`, `7474/7687`) remain **RUNNING** for manual inspection.
