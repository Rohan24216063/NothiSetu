# NothiSetu — Phase 5: Testing, Delivery & Deployment Readiness

Version 1.0 | Target specification | ২৫ ডিসেম্বর ২০২৬

## ১. উদ্দেশ্য ও evidence baseline

Phase 1–4-এর বাস্তবায়ন, নিরাপত্তা, persistence, AI quality ও demo readiness যাচাই। শেয়ার করা Windows রিপোর্টে Edge 159.0.4402.78, 10 passed/0 failed/0 skipped; 42 route, 360/768/1280 viewport পরীক্ষা; build সফল। এটি Phase 1.1 mock evidence, live backend proof নয়। 242 synthetic comparison cases ও 5000 dataset report স্বাধীনভাবে পুনরায় যাচাই বাকি। Phase 5 test results এই specification-এ বানানো হবে না।

## ২. Test environment

Windows PowerShell/IntelliJ project root; existing Node/npm, Java/Maven Wrapper, Python environment, Docker Compose versions audit। Isolated PostgreSQL test DB/Testcontainers; synthetic fixtures only; test profile separate from demo/live. Seed deterministic, clock injectable for OTP; no real SMS/LLM required for deterministic tests, live adapter tests separate. `PW_CHANNEL` optional Edge/Chrome; bundled Chromium default. Capture commit/working tree, date, browser version, environment mode, fixture version, commands, exit code. Never reset non-test database.

## ৩. Execution order

1. Audit repository, lockfiles, env example, migration and API contract; check secrets not tracked.
2. Frontend `npm ci`, existing typecheck script (verify name), `npm run lint`, `npm run build`.
3. Backend `cd backend; .\mvnw.cmd test` (verify wrapper path); integration tests with PostgreSQL; fresh migration and repeat import.
4. Python existing environment install from pinned requirements, run comparison/evaluation and API tests; actual script paths verify.
5. Start Compose dependencies and backend/AI; readiness checks; configure live frontend adapter, no silent mock fallback.
6. Run browser suite against production build and live API. Repeat mock suite separately for regression.
7. Restart backend/worker and verify same account/case/revision; backup/restore isolated DB.
8. Security, accessibility, responsive, failure injection and performance; produce evidence report.

PowerShell example (from frontend root, after dependencies ready):

```powershell
$env:PW_CHANNEL = 'msedge'
npm run build
if ($LASTEXITCODE -eq 0) { npm run test:e2e }
```

If browser launch fails record exact error, try installed Chrome or bundled Chromium; do not mark workflows failed/passed when runner never starts. First actual assertion failure inspect trace, fix application or stale accessible selector without weakening assertion. Do not alter lockfile solely to solve download issue.

## ৪. Requirements traceability and acceptance matrix

| ID | Requirement | Evidence / expected |
|---|---|---|
| T01 | 5000 synthetic citizens | SQL counts, unique BRN, one birth record each, optional NID |
| T02 | import repeat | no duplicate rows, FK integrity |
| T03 | NID second active mobile | exact verified number persisted |
| T04 | BRN-only mother mobile | registration then BRN login, unrelated number denied |
| T05 | shared mobile | same password ambiguity asks NID/BRN, no account list |
| T06 | login failure | generic wrong password, masked digits mismatch rejected |
| T07 | OTP | wrong/expired/reused/resend cooldown/purpose/attempt limit |
| T08 | consent/logout | protected access denied after revoke/logout |
| T09 | recovery | single-use reset, old sessions revoked |
| T10 | NID upgrade | same account/history, duplicate NID rejected |
| T11 | own documents | raw values/version, other citizen ID denied |
| T12 | family | self/parents/siblings/spouse/children only, dedup, unresolved |
| T13 | family privacy | relationship not permission, private document denied |
| T14 | comparison | spelling vs critical, raw evidence and source versions |
| T15 | OCR | uncertain extraction flagged, original unchanged |
| T16 | RAG | reviewed source citations, missing rule abstention |
| T17 | Setu Ask | scoped Bengali answer, injection denied |
| T18 | Setu Action | real persistent draft ID, no auto-submit |
| T19 | passport workflow | same case through submit/evidence/reply/approve/revision |
| T20 | reject | reason, no revision |
| T21 | refer | same ID, new assignment, old access denied |
| T22 | officer access | draft/unassigned cases denied |
| T23 | concurrency | one approval, stale version conflict |
| T24 | rollback | no partial decision/revision/notification |
| T25 | worker retry | dedup, failed job visible, recovery |
| T26 | recompare | pending then result, no automatic other correction |
| T27 | restart | persistent account, case, evidence, history |
| T28 | admin | role/assignment audit, no direct edit |
| T29 | outage | clear 503/retry, no mock fallback |
| T30 | responsive | 360/768/1280 no page overflow |
| T31 | accessibility | keyboard, focus, labels, status announcement |
| T32 | security | IDOR, CSRF, rate limit, upload, secret redaction |
| T33 | backup restore | isolated restore counts and sample case match |
| T34 | honest status | mock/planned/implemented/tested distinction |

Every test starts with known fixture and asserts final state via API/DB where appropriate. Map 78 frontend screens from Phase 1 and API mapping from Phase 2 to test IDs; section/modal tests not counted as distinct routes. Record unimplemented screens as planned, not passed. Existing 10-test suite is regression baseline, expand without deleting assertions.

## ৫. Security and privacy gate

Server-side ownership/assignment on every object endpoint; test citizen A requesting B's document/case/evidence, officer accessing draft/unassigned, admin attempting revision, AI tool cross-scope. Session cookie HttpOnly/Secure in HTTPS/SameSite, CSRF, exact CORS, rate limits, password hash, OTP MAC/expiry, no secret in logs. Upload signature/size/path traversal and unauthorized download. Prompt injection in OCR/RAG cannot execute tools. Consent withdrawal blocks access immediately. Audit append-only; no raw password/OTP/token. Synthetic dataset only; no real records in traces/screenshots. Review dependencies and document unresolved findings; no claim of security certification.

## ৬. AI evaluation gate

Run held-out synthetic evaluation, record engine/model/version and dataset hash. Report confusion matrix, per-class precision/recall/F1, OCR field accuracy, graph edge precision/recall, citation support, abstention and latency. Existing 242 rule cases not proof of live OCR/RAG. Original submission KPI targets: 80% early detection, >90% officer-confirmed flags, 50% officer review time reduction; require authorized pilot baseline and measurement, not demo claims. Office visits, self-service completion and backlog impact future pilot metrics. Test regional spelling and language variants; report limitations.

## ৭. Performance and resilience

Measure with 5000 synthetic citizens, representative queries (login, dashboard, family, comparison, case list/decision), cold/warm runs, concurrent load with documented hardware and sample size. Report p50/p95/error rate, DB query/index observations, queue age. Proposed targets must be agreed after baseline; no invented throughput. Simulate DB/AI/graph/worker outage, network retry, stale version, duplicate request, worker crash. Verify manual workflow when AI unavailable. Restore DB and evidence from isolated backup; derived graph/index rebuild.

## ৮. Deployment readiness

Local demo Compose: PostgreSQL persistent volume, Spring Boot, Next.js, Python AI, optional Neo4j/pgvector and worker according to implemented scope. `.env.example` placeholders only; actual secrets outside git. Health/readiness, migration before traffic, HTTPS/reverse proxy for any approved hosted demo, restricted DB/internal AI ports, least privilege, backup and rollback plan. Demo banner everywhere; no real SMS or government endpoint. CI proposed: install pinned deps → lint/typecheck → unit/integration → build → E2E → archive evidence; no automatic production deployment. Actual deployment requires user approval and appropriate hosting/data policy. Original roadmap's government pilot, domestic hosting, B2B and international expansion are future scope, not Phase 5 prototype requirements.

## ৯. Demo script

1. Public landing: explain synthetic demo and proactive verification.
2. Register NID second mobile or BRN-only mother's number; login with masked digits and mock OTP; consent.
3. Dashboard → documents → family graph; show only immediate relationships.
4. Passport readiness: show raw father-name mismatch and evidence, explain uncertainty.
5. Setu Ask gives reviewed guidance or honest unavailable status; Action creates real draft; citizen previews and submits.
6. Officer assigned case: request evidence; citizen replies; officer selects exact target field and approves with reason.
7. Citizen same case timeline, new version, old version, notification and re-verification.
8. Admin audit/health/AI status; demonstrate privacy denial and restart persistence if verified.

Demo credentials must be checked against current fixtures; never present real credentials. Reported mock OTP 246810 and demo accounts from earlier reports are not guaranteed current; label demo only. If live feature unavailable show planned/mock status, do not fake success.

## ১০. Delivery folder and handoff

Deliver README/setup, project overview, frontend/Phase 2–5 specifications, AI working guide, OpenAPI, ERD/data dictionary, migration list, dataset validation, test matrix, AI evaluation, security findings, deployment/rollback runbook, demo script, known limitations, DELIVERY_REPORT.md. Include exact commands and environment, commit/dirty state, actual pass/fail/skip/blocked counts, screenshots/traces only from real runs, no secrets. Keep source code and generated build artifacts separate; no push/deploy without approval.

## ১১. Report template

```text
Phase / date / commit:
Environment / mode / browser version:
Command / exit code:
Test counts (passed, failed, skipped, blocked):
Requirement ID / expected / actual / evidence path:
Dataset counts and validation:
AI evaluation version and metrics:
Restart/backup evidence:
Known limitations / blockers / decisions:
Changed files / migration / rollback:
Next action / approval required:
```

Release gate: all critical auth/privacy/decision/persistence tests pass in live mode, no unresolved critical security issue, build and demo verified, remaining planned features explicitly accepted as out of scope. A passing build alone is not completion. Stop after delivery report; deployment only on explicit approval.
