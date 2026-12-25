# NothiSetu — Phase 4: Integrated Workflow & Automation

Version 1.0 | Target specification | ২৫ ডিসেম্বর ২০২৬

Phase 2 already defines persistent case lifecycle; Phase 4 hardens orchestration, reliable events, assignment, evidence, re-verification and operational recovery. Phase 3 AI assists only. No duplicate case engine or automatic official decision.

## ১. End-to-end flow

```mermaid
stateDiagram-v2
 [*] --> DRAFT
 DRAFT --> SUBMITTED: citizen confirms
 SUBMITTED --> UNDER_REVIEW: assigned officer opens
 UNDER_REVIEW --> EVIDENCE_REQUESTED: officer requests
 EVIDENCE_REQUESTED --> UNDER_REVIEW: citizen replies
 UNDER_REVIEW --> UNDER_REVIEW: refer with reason
 UNDER_REVIEW --> APPROVED: human decision
 UNDER_REVIEW --> REJECTED: human decision
```

Case ID immutable across Setu draft, citizen submission, evidence, referral, decision, revision and notification. Approval/rejection terminal; new correction needs new case linked to previous history, not silent reopening. Automation operational status separate from case status.

## ২. Actor responsibilities

| Actor | Allowed | Forbidden |
|---|---|---|
| Citizen | own draft/edit/submit, evidence reply, timeline | edit official fields, approve |
| Officer | assigned submitted case review, request evidence, approve/reject/refer | draft access, unassigned access, bulk automatic decision |
| Admin | eligible assignment, operational monitoring, integrity review routing | arbitrary document edit or decision |
| Setu | evidence explanation, draft proposal | submission without confirmation, decision |
| Worker | deliver events, recompute comparison, retry | change official decision or bypass authorization |

## ৩. Draft and submission

Draft fields: caseId, citizenId, mismatchId, targetDocumentId, targetField, proposedValue, expectedDocumentVersion, evidenceIds, caseVersion, status, createdAt. Spring Boot validates ownership, allowed field, source mismatch, consent, current version. Setu preview displays raw old/proposed values, evidence and uncertainty. Citizen confirms submit; server transaction changes DRAFT→SUBMITTED, assigns eligible queue/officer or explicit unassigned queue, creates event/audit/outbox. Idempotency key + payload hash; repeated same request returns same case; changed payload conflict. Draft not visible to officer. Missing required evidence yields 422; stale version 409; UI retains draft and refreshes.

## ৪. Assignment and review

Routing based on configured service/document responsibility and active eligible officer, not AI confidence or client-supplied staff ID. No eligible officer → visible unassigned queue for authorized admin. Assignment event includes previous/new officer, reason, actor, timestamp, version. Officer dashboard counts only scoped cases; list filters status/date/service, no other citizen data. Opening review uses explicit review action and version check. Referral only eligible destination, mandatory reason, same ID; old officer loses active access. Concurrent assignment/review checks optimistic lock. Priority is configurable transparent queue policy; no invented official SLA or discriminatory scoring.

## ৫. Evidence workflow

Officer selects required evidence and writes reason/message; request ID attached to case. Citizen sees request, uploads permitted files and reply, submits against outstanding request. Validate file signature/type/size/checksum, private storage, malware scanning where available; quarantine until accepted; no public URLs. Evidence immutable metadata; access logged; authorized download short-lived or streamed. Reply transaction closes request and transitions to UNDER_REVIEW when required requests satisfied. Duplicate reply idempotent. Officer can request again with new ID. Missing/unsafe attachment visible error, no fake success. Evidence never automatically proves correctness.

## ৬. Decision and revision

Officer UI shows original/current raw values, source versions, AI report, evidence, target document/field, proposed approved value, reason, preview diff. Approve requires explicit confirmation, assignment, eligible role, status, expected case/document version, evidence references, field allowlist. Lock case and document; copy old version changing only selected field; insert revision, decision, case event, audit, notification/outbox; update pointers/status; commit atomically. Failure rollback all. Reject requires reason and no revision. Refer changes assignment only. No majority vote or copying all documents. Stale comparison/target → 409, refresh and new review. Same idempotency key returns committed decision; concurrent approval only one succeeds.

## ৭. Reliable events and automation

Proposed transactional outbox table: event_id, aggregate_type/id, aggregate_version, event_type, payload_minimal, created_at, status, attempts, next_attempt_at, lease_until, last_error_code. Unique event ID; consumer inbox unique(consumer,event_id). Write outbox in same DB transaction as domain change. Worker claims bounded batch with lock/lease, processes idempotently, marks success; crash lease expiry recovers. Retry exponential backoff with jitter, configurable cap; permanent failure dead-letter, admin retry with audit. No raw document values in event payload unless necessary and protected. Ordering per case/version; stale event no-op or re-read canonical state. Exactly-once business effect via dedup, not claim exactly-once delivery.

| Event | Consumer action | Failure behavior |
|---|---|---|
| CASE_SUBMITTED | assignment notification | retry, case remains submitted |
| CASE_ASSIGNED/REFERRED | notify new officer/citizen as appropriate | dedup, no duplicate assignment |
| EVIDENCE_REQUESTED | citizen notification | retry, request visible in case |
| EVIDENCE_REPLIED | officer notification | retry, reply remains persisted |
| CASE_APPROVED | revision notification + comparison invalidation | decision remains valid |
| CASE_REJECTED | reason notification | no document mutation |
| DOCUMENT_REVISED | recompare affected authorized records | pending/failed status, retry |
| CONSENT_WITHDRAWN | invalidate dependent access/cache | server denies immediately |
| KNOWLEDGE_PUBLISHED | rebuild reviewed index | old active version until verified switch |

## ৮. Re-verification and dependency propagation

On document revision mark affected comparison snapshots stale; enqueue job with document ID/version, find relevant own comparisons and authorized family evidence dependencies. Recompute using Phase 3 engine; before publish verify input versions still current; newer version supersedes old job. Display pending/failed/completed and old snapshot timestamp. New mismatch may produce notification and suggested next step, never automatically create submitted case or change related documents. Family projection refresh only if source relationship fields legitimately revised; unresolved references routed to review. Preserve historical evidence used in decision.

## ৯. Notification and timeline

In-app notification canonical row recipient, caseId, eventType, readAt, createdAt, dedup key. Citizen timeline includes draft/submission/assignment/evidence/decision/revision events with appropriate actor display; officer scoped history; admin audit metadata. Notification links to same case; unauthorized link denied. Mark read idempotent. Optional demo SMS adapter explicitly mock; no real SMS claim. Failure to deliver optional channel does not rollback committed decision. No private content in external notification preview.

## ১০. Scheduler and orchestration choices

Spring Boot scheduled worker/outbox is proposed minimum; n8n optional for approved notification/integration orchestration; Airflow optional for batch dataset/evaluation/index jobs, not transactional case decisions. Do not install both merely for demo. External orchestrator calls restricted internal endpoints with service identity, idempotency, deadlines, no direct DB mutation. Secrets environment only; workflow definitions version-controlled without credentials. Manual retry UI restricted to authorized admin, reason required. No auto-approval, auto-rejection, fabricated deadlines or real government submission.

## ১১. API and frontend mapping

Preserve Phase 2 `/api/v1/me/cases`, `/{id}/submit`, `/{id}/evidence-replies`, `/officer/cases/{id}/review`, `/evidence-requests`, `/approve`, `/reject`, `/refer`, `/admin/cases/{id}/assign`. Proposed additive admin `/admin/workflow/jobs`, `/{id}/retry`, `/admin/workflow/health`; reconcile existing routes. Citizen application list/detail/new/evidence/notifications: stable ID, pending state, version conflict, retry. Officer assigned cases/detail/comparison/evidence/decision/revision preview/history: explicit actions, disable pending, server-confirmed success. Admin assignment/monitoring/health/audit: queue counts, failed jobs, last error code, retry permission. No new route required if existing section suffices.

## ১২. Operational monitoring

Metrics: queue depth/oldest age, event attempts, failed jobs, re-verification latency, assignment backlog, case state counts, notification delivery; aggregate only. Correlation requestId/caseId/eventId; redact OTP, password, raw identifiers, evidence contents. Health/readiness distinguish DB, worker, AI, graph/index. Alert thresholds proposed configurable after baseline. Backup includes canonical DB and private evidence; derived projections rebuildable. Test worker restart and recovery. Retention policy documented, no deletion without approval.

## ১৩. Acceptance tests

| ID | Scenario | Expected |
|---|---|---|
| W4-01 | Setu draft to submission | same ID, explicit confirmation |
| W4-02 | no eligible officer | unassigned queue, no fake assignment |
| W4-03 | unauthorized officer/draft | denied |
| W4-04 | evidence request/reply | same case, correct request and timeline |
| W4-05 | approve selected field | one revision, all other fields unchanged |
| W4-06 | reject | reason, no revision |
| W4-07 | refer | same ID, new assignment, old access removed |
| W4-08 | concurrent approval | one commit, other conflict/idempotent |
| W4-09 | forced transaction failure | no partial revision/decision/outbox |
| W4-10 | worker crash after delivery | dedup on restart |
| W4-11 | AI unavailable after approval | decision retained, recompare pending |
| W4-12 | stale recompare job | newer snapshot not overwritten |
| W4-13 | notification retry | one visible notification |
| W4-14 | consent withdrawal | dependent access denied immediately |
| W4-15 | backend/worker restart | persistent case, events, evidence |
| W4-16 | unsafe upload | rejected/quarantined, no public access |
| W4-17 | admin retry | permission + audit, no decision mutation |
| W4-18 | passport full live browser story | same ID through revision and recheck |

## ১৪. Implementation milestones

Audit Phase 2 transaction and Phase 3 adapter; add migration/outbox and dedup → assignment/evidence hardening → decision concurrency → worker/retry → re-verification → UI monitoring → failure injection and E2E. Use real PostgreSQL integration tests, isolated test data, no destructive reset. Record commands, versions, counts, traces and known blockers. Deliver workflow diagram, event schema, retry runbook, permission matrix, test evidence, DELIVERY_REPORT.md. No push/deploy. Phase 4 complete only after restart and failure recovery verified.
