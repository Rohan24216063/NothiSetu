# NothiSetu — Phase 2: Backend, Database & Frontend Integration

সংস্করণ 1.0 | Target specification | ২৫ ডিসেম্বর ২০২৬

সহযোগী ডকুমেন্ট: `NOTHISETU_COMPLETE_FRONTEND_SPECIFICATION.md`। এই নকশা বাস্তবায়নের নির্দেশনা, বাস্তবায়ন সম্পন্ন হওয়ার দাবি নয়। API prefix `/api/v1`। নিচের নাম ও schema প্রস্তাবিত; বিদ্যমান repository audit করে migration ও compatibility বজায় রাখতে হবে।

## ১. লক্ষ্য ও সীমা

Phase 1-এর নাগরিক, কর্মকর্তা ও admin portal-এর mock data সরিয়ে Spring Boot API এবং PostgreSQL persistence চালু করা। ৫,০০০ synthetic নাগরিক, unique BRN ও জন্মনিবন্ধন; optional NID, SSC, HSC, passport, marriage। Driving licence নেই। BRN পরিচয়-সূত্র, সত্যতার নিশ্চয়তা নয়। সব portal-এ demo notice। বাস্তব SMS, OCR, RAG, LangGraph, MCP ও Neo4j live integration এই ধাপের বাধ্যতামূলক deliverable নয়। Python comparison-এর বিদ্যমান interface থাকলে adapter দিয়ে যুক্ত করা যাবে; unavailable হলে স্পষ্ট status। Case persistence-এর মৌলিক workflow এই ধাপে; উন্নত automation Phase 4।

## ২. প্রযুক্তি ও architecture

Java 21 প্রস্তাবিত (বিদ্যমান compatible version অগ্রাধিকার), Spring Boot, Maven Wrapper, Spring Web, Security, Validation, Data JPA, Flyway, PostgreSQL, Testcontainers, JUnit, MockMvc; Next.js/TypeScript existing UI; Docker Compose। Modular monolith; premature microservice নয়।

```mermaid
flowchart TD
 A[Next.js portals] --> B[Spring Boot REST API]
 B --> C[Security and authorization]
 C --> D[Domain services]
 D --> E[PostgreSQL]
 D --> F[Comparison adapter]
 F --> G[Python service optional]
 D --> H[Mock SMS adapter]
```

প্রস্তাবিত `backend/` structure: `pom.xml`, `mvnw`, `mvnw.cmd`, `src/main/java/.../{config,security,identity,auth,document,family,verification,casework,notification,admin,audit,assistant,common}`, `src/main/resources/db/migration/`, `src/test/`। প্রতিটি module-এ controller, DTO, service, repository, entity; controller সরাসরি entity serialize করবে না। Service transaction boundary; repository-তে ownership/assignment filter; DTO allowlist। Frontend `lib/api/` contract audit করে adapter রাখবে; UI component-এ SQL বা credential নয়।

## ৩. Database data dictionary

সব internal ID UUID বা বিদ্যমান stable ID; external identifiers string, leading zero সংরক্ষণ; timestamp UTC `timestamptz`; date of birth `date`; version integer; FK ও index migration-এ। নিচের logical tables বিদ্যমান schema অনুযায়ী reconcile করতে হবে।

| Table | Fields (মূল) | Constraint ও ব্যবহার |
|---|---|---|
| citizens | id, brn, created_at | PK; BRN unique, immutable identity anchor |
| citizen_identifiers | id, citizen_id, type, value, active | unique(type,value); NID optional; verified upgrade |
| documents | id, citizen_id, type, issuer, current_version, status | FK citizen; document type allowlist; birth record exactly one per citizen in demo |
| document_versions | id, document_id, version, fields_json, source_ref, issued_on, created_at, case_id | unique(document_id,version); immutable; raw values preserve |
| parent_refs | child_id, parent_id nullable, relation, raw_reference, source_version_id, resolution_status | father/mother only; unresolved preserved; no self-parent |
| marriages | id, spouse_a_id, spouse_b_id, source_document_id, status | distinct parties; canonical pair; source-backed active relationship |
| phone_links | id, citizen_id, mobile, active, source_ref | unique(citizen_id,mobile); mobile not globally unique |
| accounts | id, citizen_id, password_hash, verified_mobile, status, version | unique citizen_id; mobile indexed nonunique |
| staff_accounts | id, username, password_hash, status | unique username; no citizen privilege crossover |
| roles / staff_roles | id, code / staff_id, role_id | officer/admin permissions; unique assignments |
| sessions | id, principal_id, token_hash, expires_at, revoked_at | opaque session; no raw token storage |
| auth_flows | id, purpose, citizen_id, selected_mobile, state, expires_at | opaque flow ID; bounded lifetime; sensitive payload protected |
| otp_challenges | id, flow_id, purpose, code_mac, expires_at, attempts, consumed_at, resend_after | one-use; bind recipient/account/purpose; no raw OTP in logs |
| consents | id, account_id, policy_version, scope, granted, recorded_at | append-only events; current consent derived |
| comparisons | id, citizen_id, engine_version, status, created_at | snapshot input versions |
| mismatches | id, comparison_id, field_key, severity, evidence_json, status | source document/version references; no final truth claim |
| cases | id, citizen_id, type, status, assigned_officer_id, target_document_id, target_field, proposed_value, expected_version, version | ownership; optimistic lock; stable case ID |
| case_events | id, case_id, actor_id, event_type, payload, created_at | append-only timeline |
| evidence | id, case_id, uploader_id, storage_key, mime, size, checksum, status | access via case authorization; no public path |
| evidence_requests | id, case_id, officer_id, message, status, created_at | replies link to request |
| decisions | id, case_id, officer_id, outcome, reason, approved_value, target_field, created_at | terminal decision unique per case; referral event separate |
| notifications | id, recipient_id, case_id, type, read_at, created_at | recipient scope; no private content in public notification |
| audit_events | id, actor_id, action, resource_type, resource_id, result, request_id, created_at | append-only; redact secrets |
| services / knowledge_sources | id, title, status, source_ref, reviewed_at, version | reviewed guidance only; no fabricated rules |
| integrity_issues | id, entity_type, entity_id, reason, status, assigned_to | unresolved identity/family references; no arbitrary edit |
| settings | principal_id, locale, preferences | allowlisted preferences only |
| idempotency_keys | principal_id, operation, key, request_hash, result_ref, expires_at | unique principal+operation+key; prevent duplicate writes |

Index: document citizen/type, case citizen/status and officer/status, notification recipient/read_at, parent child/parent, phone mobile/active, audit created_at/resource. FK deletion restrictive for evidence/history. Password Argon2id or BCrypt; no plaintext. Version payload field types validated per document type; original Bengali/English text retained; normalized comparison values separate. Birth record: name, DOB, BRN, parent references and raw names; NID: identifier, name, DOB, parent names, address; SSC/HSC: certificate identifier, name, parent names, institution, exam year; passport: identifier, name, DOB, parent names where present; marriage: registration identifier, parties, date. Missing fields remain null, never invented.

## ৪. Dataset import ও migration

Audit `001_init.sql`, generator, validator, Compose ও env files যদি থাকে। Flyway applied migration edit নয়; নতুন versioned migration। Seed/import আলাদা demo profile; transaction, deterministic seed, stable IDs, repeatable import (duplicate নয়), failure report। Validate exactly 5000 unique BRN, 5000 birth records, 5000 citizens; NID uniqueness, orphan FK, invalid dates, self-parent, unresolved references, duplicate marriages, phone format, version continuity। পূর্বের রিপোর্টে 11985 documents, 4086 phone links, 394 married pairs, 3269 NID, 242 evaluation cases ছিল; এগুলো historical reported counts, actual generator output পুনরায় মাপতে হবে। Synthetic fixture ও intentional mismatch পৃথক manifest। Production profile-এ demo seeding নিষিদ্ধ।

## ৫. API common contract

JSON UTF-8; authenticated actor session থেকে, client-supplied citizenId/role বিশ্বাস নয়। `200` read/update, `201` create, `204` logout, `400` malformed, `401` unauthenticated, `403` role denied, `404` inaccessible object যেখানে enumeration ঝুঁকি, `409` duplicate/stale/invalid transition, `422` field validation, `429` rate limit, `503` dependency unavailable। Error `{code,messageKey,fieldErrors,requestId}`; stack trace নয়। List `{items,page,size,total}`; default 20, max 100; allowlisted sort/filter। Mutation idempotency key ও expectedVersion যেখানে প্রযোজ্য। Session cookie HttpOnly, Secure in HTTPS, SameSite; CSRF protection, exact allowed origins, credentials; no localStorage secrets। Next.js same-origin proxy/BFF প্রস্তাবিত।

## ৬. Authentication: registration, login, recovery, upgrade

### Registration
`POST /auth/register/start` `{identifierType,identifier,password,confirmPassword}` → `{flowId,nextStep}`। বাংলা digits normalize; BRN 17 digits, NID demo dataset-এর অনুমোদিত format; password policy server-side; NID থাকলে BRN-only registration bypass নয়। Existing account generic response; rate limit। `POST /auth/register/phone` `{flowId,mobile}` → masked destination, expiry। NID হলে own active link; BRN-only হলে resolved father/mother-এর NID-linked active number; অন্য আত্মীয় নয়। `POST /auth/register/verify` `{flowId,otp}` → account created, login next; transaction-এ OTP consume + unique account + exact selected mobile। Concurrent registration duplicate block।

### Login
`POST /auth/login/start` `{identifier,password}` → generic invalid credentials অথবা flow nextStep। Mobile shared হলে password matches filter; একাধিক match হলে `POST /auth/login/identify` `{flowId,identifier}`; অন্য account list প্রকাশ নয়। `POST /auth/login/phone` `{flowId,middleSeven}`; verified mobile-এর first 01 ও last two mask; ভুল সাত অঙ্ক reject; তারপর OTP। `POST /auth/login/verify` `{flowId,otp}` → session + consentRequired। `POST /auth/otp/resend` `{flowId}` old challenge invalidate। প্রস্তাবিত demo policy: OTP 5 min, resend 60 sec, max 5 attempts, configurable rate limit per account/IP; test clock injectable। Mock SMS code fixture কেবল demo/test profile-এ; real provider দাবি নয়। `POST /auth/logout` revoke session; `GET /auth/session` minimal actor/role/consent status।

### Recovery ও NID upgrade
`POST /auth/recovery/start`, `/auth/recovery/verify`, `/auth/recovery/reset`: verified mobile challenge; generic response; reset token single-use; password change revoke old sessions। `POST /me/identity/upgrade/start`, `/me/identity/upgrade/verify`: registry NID একই citizen-এর কিনা যাচাই, প্রয়োজনীয় OTP, unique identifier link; account ID, BRN, history অপরিবর্তিত। NID অন্য নাগরিকের হলে reject; নতুন account নয়। `POST /staff/auth/login` staff credentials ও role check; citizen login পৃথক।

## ৭. Citizen domain services

`GET /me/profile` নিজ identity, masked mobile, upgrade eligibility; `GET /me/dashboard` authorized counts; `GET /me/documents` type filter; `GET /me/documents/{id}` raw current fields + version; `/versions` immutable history। অন্য নাগরিকের document ID দিয়ে access deny। `GET /me/family` self/father/mother/siblings/spouse/children only: parent refs, common parent dedup, marriage record, reverse parent; missing/conflicting issue; no extended traversal। `GET /me/family/{id}` minimal relationship evidence, private document নয়; `POST /me/family/reviews` evidence-backed review request, direct relationship edit নয়।

`POST /me/comparisons` authorized document IDs, version snapshot → comparison ID/status; `GET /me/mismatches`, `/{id}`, `/{id}/guidance` raw values, severity, evidence refs, reviewed guidance or unavailable। Normalization must not overwrite raw; transliteration uncertainty explicit; no fraud verdict। `GET /services`, `/{id}`, `/public/services`, `/public/services/{id}`, `/public/help` reviewed content only। `POST /me/assistant/ask` scoped context; `/drafts` persistent draft from authorized mismatch; no auto-submit; live AI absent হলে deterministic demo label। `GET /me/notifications`, `PATCH /me/notifications/{id}` own read state। `GET/POST /me/consents` versioned scope; withdrawal blocks dependent access, history retained। `PATCH /me/settings`, `POST /me/password` validated settings/password; revoke sessions on change।

## ৮. Case workflow ও officer decision

```mermaid
stateDiagram-v2
 [*] --> DRAFT
 DRAFT --> SUBMITTED
 SUBMITTED --> UNDER_REVIEW
 UNDER_REVIEW --> EVIDENCE_REQUESTED
 EVIDENCE_REQUESTED --> UNDER_REVIEW
 UNDER_REVIEW --> APPROVED
 UNDER_REVIEW --> REJECTED
 UNDER_REVIEW --> UNDER_REVIEW: referral changes assignment
```

`POST /me/cases` create draft with mismatchId, targetDocumentId, targetField, proposedValue, expectedDocumentVersion; `PATCH /me/cases/{id}` only own draft; `POST /me/cases/{id}/submit` explicit confirmation, validate evidence/target/version; assign according to configured service responsibility, not arbitrary client officer; `GET /me/cases`, `/{id}` timeline; `POST /me/cases/{id}/evidence-replies` only outstanding request, same case ID; evidence upload endpoint proposed `/me/cases/{id}/evidence` multipart, size/type allowlist, checksum, private storage, reject unsafe file; authorized download only।

Officer: `GET /officer/dashboard`, `/cases`, `/cases/{id}` assigned submitted cases only; `/identity`, `/comparison`, `/analysis`, `/evidence`, `/decision-context`, `/revision-preview` scoped views; `POST /officer/cases/{id}/review` transition; `/evidence-requests` reason/message; `/approve` target document, field, approved value, reason, evidence IDs, expected case/document version; `/reject` mandatory reason; `/refer` eligible destination + reason, same case ID; `/history`, `/analytics`, `/me`, `/settings`, `/notifications` scoped।

Approval transaction: lock case and target document; check actor assignment, status, consent/authority, evidence, expected versions, target belongs to applicant, field allowlist; copy previous version changing only approved field; insert revision + decision + event + audit + notification; update current version and case status; commit together. Any failure rollback all. Duplicate retry returns same outcome; stale version 409 and refresh; reject/refer never modify document. Recomparison after commit with durable pending state; failure does not erase valid decision. Admin/AI cannot approve or directly edit. Officer cannot see draft or unassigned case. Evidence request/reply retains timeline; referral removes former officer active access subject to authorized history policy।

## ৯. Admin domain

`GET /admin/dashboard`, `/users`, `POST /admin/users/{id}/status` reason + audit; `/officers`, `PATCH /admin/officers/{id}` status/assignment eligibility; `/roles`, `POST /admin/role-assignments` explicit permission, prevent unauthorized escalation; `/documents`, `/integrity`, `/integrity/issues`, `/family/issues`, `POST /admin/family/issues/{id}/assign` review routing, no raw document mutation; `/cases`, `POST /admin/cases/{id}/assign` submitted eligible case only; `/ai/status`, `/ai/evaluations`, `POST /admin/ai/evaluations/runs` only available adapter; `/knowledge`, `POST /admin/knowledge/{id}/review` source/version/reviewer; `/knowledge/index-status`, `POST /admin/knowledge/index` planned if RAG absent; `/mcp/status` planned status; `/governance`, `POST /admin/governance/policy-versions` audit/version; `/audit`, `/security/summary`, `/analytics`, `/health`, `/settings`, `PATCH /admin/settings` allowlist. Sensitive metrics aggregate; no raw OTP/password; health endpoint minimal publicly, details admin-only।

## ১০. Permission matrix

| Action | Citizen | Officer | Admin | AI |
|---|---|---|---|---|
| Own documents | read | assigned case evidence only | integrity metadata | scoped read |
| Family graph | own minimal | case-required only | unresolved metadata | scoped |
| Draft/submit | own | no | no | draft only with citizen intent |
| Evidence reply | own case | request/review assigned | no arbitrary access | no |
| Approve/reject/refer | no | assigned + eligible | assignment only | no |
| Revision write | no | approval transaction only | no | no |
| Role management | no | no | authorized admin | no |
| Audit | own timeline | scoped history | authorized audit | no |

Server checks every request; UI hiding not security. Consent does not replace ownership/role checks. Rate limiting, CSRF, CORS, parameterized queries, input length limits, log redaction, file access, dependency timeouts, no secret in git।

## ১১. Frontend integration sequence

1. Audit existing `lib/api/`, types, fixtures, routes and tests; preserve visual design, Bengali labels and accessibility.
2. Configure `NEXT_PUBLIC_API_MODE=mock|live` (non-secret) and server API base URL; live mode must not silently fall back to mock on failure. Demo banner remains because dataset synthetic.
3. Map auth flow/session first; route guards server-authoritative; refresh session on reload; logout clears session.
4. Connect profile, dashboard, documents, family, verification, services, Setu draft, cases, notifications, officer, admin in order. DTO adapter preserves current component props; no client-only mutation as source of truth.
5. Map 401/403/404/409/422/429/503 to existing states; disable duplicate submit; refresh server data after mutation; no sensitive URL query. `/citizen/*` legacy redirect if present; `/dashboard/*` canonical.
6. Planned AI screens show unavailable/planned honestly; no fake live metrics. Preserve `PW_CHANNEL` optional browser configuration and existing tests.

## ১২. Setup, operations ও configuration

Use `.env.example` placeholders: DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD, SPRING_PROFILES_ACTIVE, SESSION_SECRET/OTP_MAC_SECRET, SMS_MODE, AI_BASE_URL, API_BASE_URL, allowed origins. No real secret. Compose PostgreSQL healthcheck, persistent volume, backend health, optional AI service. Windows PowerShell: `docker compose up -d postgres` (actual service name verify), `cd backend`, `.\mvnw.cmd test`, `.\mvnw.cmd spring-boot:run` with configured demo profile. Frontend root `npm ci`, `npm run build`, `npm run test:e2e` after backend ready. Use isolated test DB/Testcontainers; never reset user DB without approval. Backup/restore demo DB test; verify restart persistence. Structured request ID, health/readiness, migration failure visible; no push/deploy without approval.

## ১৩. Test plan ও acceptance gate

| ID | Test | Expected |
|---|---|---|
| P2-01 | migration fresh DB + repeat import | exact 5000 citizens/BRNs/birth records; no duplicates |
| P2-02 | NID second active mobile registration | exact selected mobile persisted |
| P2-03 | BRN-only mother's mobile registration then login | same citizen account; unrelated mobile rejected |
| P2-04 | shared phone same password | extra identifier; no other account leak |
| P2-05 | wrong password/masked digits/OTP expiry/reuse/resend | generic rejection, cooldown, single use |
| P2-06 | concurrent duplicate registration | one account only |
| P2-07 | recovery and NID upgrade | same history/account, old sessions revoked on reset |
| P2-08 | consent withdrawal and direct object access | unauthorized private data denied |
| P2-09 | family graph | only immediate members, dedup, unresolved explicit |
| P2-10 | comparison | raw evidence/version, no invented truth |
| P2-11 | Setu draft → submit → evidence request/reply → approve | same case ID, only selected field revision, notification/audit |
| P2-12 | reject and refer | reason, unchanged document, correct assignment |
| P2-13 | concurrent approval/stale version/forced failure | one revision or rollback; 409 conflict |
| P2-14 | restart backend and refresh browser | accounts/cases/history persist |
| P2-15 | role escalation, IDOR, CSRF, rate limit, upload | blocked and audited as appropriate |
| P2-16 | admin status/assignment | authorized changes only, audit |
| P2-17 | API failure and AI unavailable | clear retry/status, no mock fallback |
| P2-18 | frontend suite at 360/768/1280 | existing flows and no overflow regression |

Unit tests domain rules; repository tests real PostgreSQL via Testcontainers; API integration tests auth/ownership/state; browser tests live backend, not mock. Existing 10/10 Edge Phase 1.1 report is not Phase 2 proof. Record actual command, exit code, counts, failing assertion, browser version, dataset validation and restart evidence in `DELIVERY_REPORT.md`।

## ১৪. Implementation milestones ও AI coding agent rules

A: repository audit + schema/contract gap report; B: Spring Boot skeleton/migrations/import; C: auth/security; D: citizen read APIs/family; E: comparison adapter + persistent cases; F: officer/admin/audit; G: live frontend adapter; H: integration/E2E and delivery. Each milestone compile/test before next; inspect existing files first, no duplicate architecture, no destructive migration, no fake results, no unrelated feature, no push/deploy. If blocked, report exact command/error and remaining work. Keep mock mode for regression; live proof separate. Deliver OpenAPI contract, migration list, env/setup, dataset validation, permission tests, route mapping and actual evidence. Phase 2 complete only after persistent end-to-end acceptance, not merely build success.

## ১৫. Frontend page-by-page backend traceability

নিচের mapping সহযোগী Frontend Specification-এর ৭৮টি page/screen থেকে নেওয়া। Section/modal-কে নতুন URL বানানো বাধ্যতামূলক নয়। সংক্ষিপ্ত endpoint notation-এ relative action একই resource-এর অধীন; implementation-এর আগে OpenAPI-তে পূর্ণ path নির্ধারণ করতে হবে। প্রতিটি read-এ role/ownership, mutation-এ validation/transaction/audit, applicable tests P2-01–18 প্রযোজ্য।

### সাধারণ দর্শনার্থী

#### পেজ 01 — Landing Page
- **অবস্থান:** `/` — বিদ্যমান route।
- **প্রবেশাধিকার:** Public; কোনো private API নয়।
- **Data/API contract:** Public content
- **Validation ও ফলাফল:** CTA সঠিক route; unauthenticated অবস্থায় private data নেই

#### পেজ 02 — প্রজেক্ট পরিচিতি
- **অবস্থান:** `/#about` — section।
- **প্রবেশাধিকার:** Public; কোনো private API নয়।
- **Data/API contract:** Public content
- **Validation ও ফলাফল:** বাস্তব সরকারি সেবা দাবি নেই

#### পেজ 03 — নথিসেতু কীভাবে কাজ করে
- **অবস্থান:** `/#how-it-works` — section।
- **প্রবেশাধিকার:** Public; কোনো private API নয়।
- **Data/API contract:** Public content
- **Validation ও ফলাফল:** AI decision নয় স্পষ্ট

#### পেজ 04 — সেবাসমূহ
- **অবস্থান:** `/#services` — section।
- **প্রবেশাধিকার:** Public; কোনো private API নয়।
- **Data/API contract:** GET /public/services
- **Validation ও ফলাফল:** ছয় ধরনের নথি; driving licence নেই

#### পেজ 05 — সেবার বিস্তারিত
- **অবস্থান:** `/services/[id]` — প্রস্তাবিত।
- **প্রবেশাধিকার:** Public; কোনো private API নয়।
- **Data/API contract:** GET /public/services/{id}
- **Validation ও ফলাফল:** অজানা ID 404; সরকারি নিয়ম বানানো নয়

#### পেজ 06 — সচরাচর জিজ্ঞাসা
- **অবস্থান:** `/#faq` — section।
- **প্রবেশাধিকার:** Public; কোনো private API নয়।
- **Data/API contract:** Public content
- **Validation ও ফলাফল:** Keyboard accordion; sensitive data নেই

#### পেজ 07 — গোপনীয়তা ও নিরাপত্তা
- **অবস্থান:** `/#privacy` — section।
- **প্রবেশাধিকার:** Public; কোনো private API নয়।
- **Data/API contract:** Public policy
- **Validation ও ফলাফল:** Consent না দিয়েও public page দেখা যায়

#### পেজ 08 — সাহায্য ও যোগাযোগ
- **অবস্থান:** `/#help` — section।
- **প্রবেশাধিকার:** Public; কোনো private API নয়।
- **Data/API contract:** Public content
- **Validation ও ফলাফল:** সব link কার্যকর

### নাগরিক

#### পেজ 01 — Registration
- **অবস্থান:** `/register` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **Data/API contract:** POST /auth/register/start; citizen, account
- **Validation ও ফলাফল:** NID থাকলে BRN bypass নয়; duplicate block

#### পেজ 02 — Mobile Number Selection & Verification
- **অবস্থান:** `/register/phone` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **Data/API contract:** POST /auth/register/phone; phone_link, challenge
- **Validation ও ফলাফল:** দ্বিতীয় নম্বর ও মায়ের নম্বর নির্বাচন; unrelated নম্বর reject

#### পেজ 03 — Registration OTP
- **অবস্থান:** `/register/otp` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **Data/API contract:** POST /auth/register/verify, /auth/otp/resend; account, challenge
- **Validation ও ফলাফল:** একই OTP পুনর্ব্যবহার নয়; exact selected mobile persist

#### পেজ 04 — Login
- **অবস্থান:** `/login` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **Data/API contract:** POST /auth/login/start; account
- **Validation ও ফলাফল:** ভুল password-এ account existence leak নয়

#### পেজ 05 — Shared Mobile Account Identification
- **অবস্থান:** `/login/identify` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **Data/API contract:** POST /auth/login/identify
- **Validation ও ফলাফল:** একই mobile+password-এর সঠিক account; অন্য identifier reject

#### পেজ 06 — Masked Mobile Verification
- **অবস্থান:** `/login/verify-phone` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **Data/API contract:** POST /auth/login/phone
- **Validation ও ফলাফল:** ভুল middle seven reject; অন্য linked phone নয়

#### পেজ 07 — Login OTP
- **অবস্থান:** `/login/otp` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **Data/API contract:** POST /auth/login/verify, /auth/otp/resend
- **Validation ও ফলাফল:** wrong/expiry/resend/reuse; refresh-এ challenge নিরাপদ

#### পেজ 08 — Consent & Privacy
- **অবস্থান:** `/consent` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **Data/API contract:** POST /me/consents; consent
- **Validation ও ফলাফল:** Unchecked optional default; consent version persist

#### পেজ 09 — Account Recovery
- **অবস্থান:** `/recover` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **Data/API contract:** POST /auth/recovery/start, /verify, /reset
- **Validation ও ফলাফল:** অন্য account reset নয়; expired OTP reject

#### পেজ 10 — Citizen Dashboard
- **অবস্থান:** `/dashboard` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **Data/API contract:** GET /me/dashboard; citizen, document, case, notification
- **Validation ও ফলাফল:** Counts source-এর সঙ্গে মেলে; অন্য নাগরিকের data নেই

#### পেজ 11 — আমার প্রোফাইল
- **অবস্থান:** `/dashboard/profile` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **Data/API contract:** GET /me/profile
- **Validation ও ফলাফল:** নথি না থাকলে absent; profile direct edit blocked

#### পেজ 12 — আমার নথিসমূহ
- **অবস্থান:** `/dashboard/documents` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **Data/API contract:** GET /me/documents; document
- **Validation ও ফলাফল:** NID without SSC/HSC valid; ownership enforced

#### পেজ 13 — নথির বিস্তারিত ও সংস্করণের ইতিহাস
- **অবস্থান:** `/dashboard/documents/[id]` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **Data/API contract:** GET /me/documents/{id}, /versions
- **Validation ও ফলাফল:** অন্য ID 403/404; old version immutable

#### পেজ 14 — আমার পরিবার
- **অবস্থান:** `/dashboard/family` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **Data/API contract:** GET /me/family; relationship, document
- **Validation ও ফলাফল:** Common parent siblings, marriage spouse, reverse child; private docs denied

#### পেজ 15 — পারিবারিক সম্পর্কের বিস্তারিত
- **অবস্থান:** `/dashboard/family (drawer)` — section।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **Data/API contract:** GET /me/family/{id}, POST /me/family/reviews
- **Validation ও ফলাফল:** Relationship alone grants no document access

#### পেজ 16 — নথি যাচাই
- **অবস্থান:** `/dashboard/verification` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **Data/API contract:** GET /me/mismatches, POST /me/comparisons
- **Validation ও ফলাফল:** Raw values preserved; missing field not fabricated

#### পেজ 17 — অসংগতির বিস্তারিত বিশ্লেষণ
- **অবস্থান:** `/dashboard/verification/[id]` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **Data/API contract:** GET /me/mismatches/{id}
- **Validation ও ফলাফল:** Spelling vs critical distinction; AI verdict নয়

#### পেজ 18 — সমস্যা সমাধানের নির্দেশনা
- **অবস্থান:** `/dashboard/verification/[id] (section)` — section।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **Data/API contract:** GET /me/mismatches/{id}/guidance
- **Validation ও ফলাফল:** Source absent হলে guidance unverified; no invented rules

#### পেজ 19 — সেবাসমূহ
- **অবস্থান:** `/dashboard/services` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **Data/API contract:** GET /services
- **Validation ও ফলাফল:** Missing document service still visible; no fake eligibility

#### পেজ 20 — সেবার বিস্তারিত
- **অবস্থান:** `/dashboard/services/[id]` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **Data/API contract:** GET /services/{id}
- **Validation ও ফলাফল:** Unknown ID 404; no external submission claim

#### পেজ 21 — Setu AI Assistant
- **অবস্থান:** `/dashboard/assistant` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **Data/API contract:** POST /me/assistant/ask, /drafts
- **Validation ও ফলাফল:** Cross-user prompt denied; no fabricated source; draft appears in applications

#### পেজ 22 — নতুন আবেদন
- **অবস্থান:** `/dashboard/applications/new` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **Data/API contract:** POST /me/cases, PATCH /me/cases/{id}, POST /submit
- **Validation ও ফলাফল:** No duplicate submit; draft not officer-visible

#### পেজ 23 — আমার আবেদনসমূহ
- **অবস্থান:** `/dashboard/applications` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **Data/API contract:** GET /me/cases
- **Validation ও ফলাফল:** Only own cases; 360/768 overflow নেই

#### পেজ 24 — আবেদনের বিস্তারিত ও Timeline
- **অবস্থান:** `/dashboard/applications/[id]` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **Data/API contract:** GET /me/cases/{id}
- **Validation ও ফলাফল:** Same ID throughout; unauthorized ID denied

#### পেজ 25 — অতিরিক্ত প্রমাণ প্রদান
- **অবস্থান:** `/dashboard/applications/[id] (section)` — section।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **Data/API contract:** POST /me/cases/{id}/evidence-replies
- **Validation ও ফলাফল:** Only evidence-requested case; failure retains input

#### পেজ 26 — Notifications
- **অবস্থান:** `/dashboard/notifications` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **Data/API contract:** GET /me/notifications, PATCH /me/notifications/{id}
- **Validation ও ফলাফল:** No other user's notification; count updates

#### পেজ 27 — BRN থেকে NID Upgrade
- **অবস্থান:** `/dashboard/profile (section)` — section।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **Data/API contract:** POST /me/identity/upgrade/start, /verify
- **Validation ও ফলাফল:** Duplicate/mismatched NID reject; case history unchanged

#### পেজ 28 — Account Settings
- **অবস্থান:** `/dashboard/settings` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **Data/API contract:** PATCH /me/settings, POST /me/password, /auth/logout
- **Validation ও ফলাফল:** Session invalidation; no unverified mobile edit

#### পেজ 29 — Consent Management
- **অবস্থান:** `/dashboard/settings (section)` — section।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **Data/API contract:** GET /me/consents, POST /me/consents
- **Validation ও ফলাফল:** Revocation enforced server-side

#### পেজ 30 — সাহায্য ও অভিযোগ
- **অবস্থান:** `/dashboard/settings (help section)` — section।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **Data/API contract:** GET /public/help
- **Validation ও ফলাফল:** No personal data sent outside scope

### সরকারি কর্মকর্তা

#### পেজ 01 — Officer Login
- **অবস্থান:** `/officer/login` — বিদ্যমান route।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **Data/API contract:** POST /staff/auth/login
- **Validation ও ফলাফল:** Citizen/admin role cannot enter officer portal

#### পেজ 02 — Officer Dashboard
- **অবস্থান:** `/officer` — বিদ্যমান route।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **Data/API contract:** GET /officer/dashboard
- **Validation ও ফলাফল:** Counts only authorized assignments

#### পেজ 03 — Assigned Applications
- **অবস্থান:** `/officer/cases` — বিদ্যমান route।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **Data/API contract:** GET /officer/cases
- **Validation ও ফলাফল:** Unassigned/draft invisible

#### পেজ 04 — Application Details
- **অবস্থান:** `/officer/cases/[id]` — বিদ্যমান route।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **Data/API contract:** GET /officer/cases/{id}, POST /review
- **Validation ও ফলাফল:** Ownership/assignment checked; stale state conflict

#### পেজ 05 — Applicant Identity Verification
- **অবস্থান:** `/officer/cases/[id] (section)` — section।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **Data/API contract:** GET /officer/cases/{id}/identity
- **Validation ও ফলাফল:** No unrelated citizen lookup

#### পেজ 06 — Document Comparison
- **অবস্থান:** `/officer/cases/[id] (section)` — section।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **Data/API contract:** GET /officer/cases/{id}/comparison
- **Validation ও ফলাফল:** Raw value unchanged; unrelated documents hidden

#### পেজ 07 — AI Analysis Report
- **অবস্থান:** `/officer/cases/[id] (section)` — section।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **Data/API contract:** GET /officer/cases/{id}/analysis
- **Validation ও ফলাফল:** AI failure does not fabricate result; mobile min-width safe

#### পেজ 08 — Evidence Review
- **অবস্থান:** `/officer/cases/[id] (section)` — section।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **Data/API contract:** GET /officer/cases/{id}/evidence
- **Validation ও ফলাফল:** Scoped file access; unsafe file rejected

#### পেজ 09 — Request Additional Evidence
- **অবস্থান:** `/officer/cases/[id] (dialog)` — section।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **Data/API contract:** POST /officer/cases/{id}/evidence-requests
- **Validation ও ফলাফল:** Reason required; same case ID

#### পেজ 10 — Correction Decision
- **অবস্থান:** `/officer/cases/[id] (section)` — section।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **Data/API contract:** GET /officer/cases/{id}/decision-context
- **Validation ও ফলাফল:** Target explicit; stale version rejected

#### পেজ 11 — Application Approval
- **অবস্থান:** `/officer/cases/[id] (dialog)` — section।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **Data/API contract:** POST /officer/cases/{id}/approve
- **Validation ও ফলাফল:** Only selected field changes; duplicate approval blocked

#### পেজ 12 — Application Rejection
- **অবস্থান:** `/officer/cases/[id] (dialog)` — section।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **Data/API contract:** POST /officer/cases/{id}/reject
- **Validation ও ফলাফল:** Reason required; document unchanged

#### পেজ 13 — Application Referral
- **অবস্থান:** `/officer/cases/[id] (dialog)` — section।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **Data/API contract:** POST /officer/cases/{id}/refer
- **Validation ও ফলাফল:** Invalid destination denied; history retained

#### পেজ 14 — Document Revision Preview
- **অবস্থান:** `/officer/cases/[id] (dialog)` — section।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **Data/API contract:** GET /officer/cases/{id}/revision-preview
- **Validation ও ফলাফল:** No write until approval; conflict refresh

#### পেজ 15 — Completed Applications
- **অবস্থান:** `/officer/history (filter)` — section।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **Data/API contract:** GET /officer/history?status=completed
- **Validation ও ফলাফল:** No editing completed case

#### পেজ 16 — Application History
- **অবস্থান:** `/officer/history` — বিদ্যমান route।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **Data/API contract:** GET /officer/history
- **Validation ও ফলাফল:** Historical access policy enforced

#### পেজ 17 — Officer Analytics
- **অবস্থান:** `/officer/analytics` — বিদ্যমান route।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **Data/API contract:** GET /officer/analytics
- **Validation ও ফলাফল:** No invented metrics; no global private data

#### পেজ 18 — Notifications
- **অবস্থান:** `/officer (notification panel)` — section।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **Data/API contract:** GET /officer/notifications, PATCH /officer/notifications/{id}
- **Validation ও ফলাফল:** Reassigned case access rechecked

#### পেজ 19 — Officer Profile & Settings
- **অবস্থান:** `/officer (profile panel)` — section।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **Data/API contract:** GET /officer/me, PATCH /officer/settings
- **Validation ও ফলাফল:** Role read-only; logout invalidates session

### সিস্টেম অ্যাডমিন

#### পেজ 01 — Admin Login
- **অবস্থান:** `/admin/login` — বিদ্যমান route।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **Data/API contract:** POST /staff/auth/login
- **Validation ও ফলাফল:** Officer/citizen denied

#### পেজ 02 — Admin Dashboard
- **অবস্থান:** `/admin` — বিদ্যমান route।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **Data/API contract:** GET /admin/dashboard
- **Validation ও ফলাফল:** Counts backed by data; failure not zero

#### পেজ 03 — Citizen Account Management
- **অবস্থান:** `/admin/users` — বিদ্যমান route।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **Data/API contract:** GET /admin/users, POST /admin/users/{id}/status
- **Validation ও ফলাফল:** Audit status change; no arbitrary document edit

#### পেজ 04 — Officer Management
- **অবস্থান:** `/admin/users (staff tab)` — section।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **Data/API contract:** GET /admin/officers, PATCH /admin/officers/{id}
- **Validation ও ফলাফল:** No unauthorized role escalation

#### পেজ 05 — Roles & Permissions
- **অবস্থান:** `/admin/roles` — বিদ্যমান route।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **Data/API contract:** GET /admin/roles, POST /admin/role-assignments
- **Validation ও ফলাফল:** Server enforces role matrix

#### পেজ 06 — Document Registry Management
- **অবস্থান:** `/admin/documents` — বিদ্যমান route।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **Data/API contract:** GET /admin/documents, /integrity
- **Validation ও ফলাফল:** Read-only registry; no arbitrary correction

#### পেজ 07 — Family Relationship Integrity
- **অবস্থান:** `/admin/family` — বিদ্যমান route।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **Data/API contract:** GET /admin/family/issues, POST /assign
- **Validation ও ফলাফল:** No extended family expansion or automatic links

#### পেজ 08 — Unresolved Identity & Relationship Issues
- **অবস্থান:** `/admin/family (issues tab)` — section।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **Data/API contract:** GET /admin/integrity/issues
- **Validation ও ফলাফল:** Missing evidence remains unresolved

#### পেজ 09 — Application Assignment
- **অবস্থান:** `/admin/governance (assignment tab)` — section।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **Data/API contract:** GET /admin/cases, POST /admin/cases/{id}/assign
- **Validation ও ফলাফল:** Draft excluded; no admin decision

#### পেজ 10 — Application Monitoring
- **অবস্থান:** `/admin/governance (monitor tab)` — section।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **Data/API contract:** GET /admin/cases
- **Validation ও ফলাফল:** No approval/rejection as admin

#### পেজ 11 — AI Management
- **অবস্থান:** `/admin/ai` — বিদ্যমান route।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **Data/API contract:** GET /admin/ai/status
- **Validation ও ফলাফল:** Unavailable capability clearly marked

#### পেজ 12 — AI Evaluation & Performance
- **অবস্থান:** `/admin/ai (evaluation tab)` — section।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **Data/API contract:** GET /admin/ai/evaluations, POST /runs
- **Validation ও ফলাফল:** No fabricated scores; synthetic scope

#### পেজ 13 — Knowledge Base Management
- **অবস্থান:** `/admin/knowledge` — বিদ্যমান route।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **Data/API contract:** GET /admin/knowledge, POST /admin/knowledge/{id}/review
- **Validation ও ফলাফল:** Unreviewed source excluded

#### পেজ 14 — RAG Source Management
- **অবস্থান:** `/admin/knowledge (index tab)` — section।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **Data/API contract:** GET /admin/knowledge/index-status, POST /index
- **Validation ও ফলাফল:** No live RAG claim without evidence

#### পেজ 15 — MCP Management
- **অবস্থান:** `/admin/mcp` — বিদ্যমান route।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **Data/API contract:** GET /admin/mcp/status
- **Validation ও ফলাফল:** Unavailable tools disabled; no secret display

#### পেজ 16 — System Governance
- **অবস্থান:** `/admin/governance` — বিদ্যমান route।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **Data/API contract:** GET /admin/governance, POST /policy-versions
- **Validation ও ফলাফল:** No fabricated government policy

#### পেজ 17 — Audit Logs
- **অবস্থান:** `/admin/audit` — বিদ্যমান route।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **Data/API contract:** GET /admin/audit
- **Validation ও ফলাফল:** No edit/delete; no password/OTP in logs

#### পেজ 18 — Security & Consent Monitoring
- **অবস্থান:** `/admin/governance (security tab)` — section।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **Data/API contract:** GET /admin/security/summary
- **Validation ও ফলাফল:** No unnecessary private content; revocation reflected

#### পেজ 19 — System Analytics
- **অবস্থান:** `/admin/analytics` — বিদ্যমান route।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **Data/API contract:** GET /admin/analytics
- **Validation ও ফলাফল:** No unsupported metrics; clear denominator

#### পেজ 20 — System Health
- **অবস্থান:** `/admin/settings (health tab)` — section।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **Data/API contract:** GET /admin/health
- **Validation ও ফলাফল:** Failure shown as unavailable; no false healthy

#### পেজ 21 — System Settings
- **অবস্থান:** `/admin/settings` — বিদ্যমান route।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **Data/API contract:** GET /admin/settings, PATCH /admin/settings
- **Validation ও ফলাফল:** Invalid config rejected; demo label cannot silently disappear

## ১৬. সীমাবদ্ধতা ও সিদ্ধান্ত

এই specification বর্তমান frontend Markdown ও শেয়ার করা test/build রিপোর্টের সঙ্গে মিলিয়ে তৈরি। সর্বশেষ Windows working tree, Spring Boot implementation, live database এবং প্রথম submission সরাসরি যাচাই করা হয়নি। Java version, session strategy, OTP timing, table names ও API paths প্রস্তাবিত engineering defaults; existing contract audit করে অনুমোদিত পরিবর্তন নথিভুক্ত করতে হবে। কোনো Phase 2 test এই ডকুমেন্ট তৈরির সময় চালানো হয়নি।
