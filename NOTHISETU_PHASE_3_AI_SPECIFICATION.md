# NothiSetu — Phase 3: AI & Intelligent Verification

Version 1.0 | Target specification | ২৫ ডিসেম্বর ২০২৬

পূর্বশর্ত: Phase 1 frontend specification এবং Phase 2 backend/database specification। মূল submission-এর AI flow: OCR → matching → Neo4j → RAG (pgvector) → Setu explanation → agent draft। সব synthetic; কোনো বাস্তব সরকারি integration দাবি নয়।

## ১. উদ্দেশ্য ও architecture

```mermaid
flowchart TD
 A[Citizen or assigned officer] --> B[Spring Boot authorization]
 B --> C[Python FastAPI]
 C --> D[OCR and field extraction]
 C --> E[Deterministic comparison]
 C --> F[Neo4j evidence projection]
 C --> G[Reviewed pgvector knowledge]
 D --> E
 E --> H[LangGraph orchestration]
 F --> H
 G --> H
 H --> I[Setu explanation or draft proposal]
 I --> B
 B --> J[PostgreSQL case and audit]
```

Spring Boot একমাত্র authoritative identity, permission, case ও revision writer। Python service সরাসরি account বা document mutate করবে না। PostgreSQL canonical; Neo4j ও vector index derived projection। AI failure হলে read-only documents ও manual case workflow সচল থাকবে।

## ২. Component contract

| Component | Input | Output | সীমা |
|---|---|---|---|
| OCR | authorized evidence image/PDF | field candidates, page, bounding box, confidence | raw source অপরিবর্তিত; uncertain field review |
| Normalizer | raw name/date/identifier | normalized representation, transformations | original overwrite নয় |
| Matcher | authorized versioned field pairs | classification, score, reason | সত্য বা fraud verdict নয় |
| Graph | resolved parent/marriage refs | immediate relationships, source refs | নাম থেকে edge নয় |
| Dependency | mismatch + reviewed service prerequisites | ordered candidate steps, blockers | cycle/unknown হলে review |
| RAG | question, service, locale | reviewed passages, source/version | unreviewed বা expired source নয় |
| Setu | scoped evidence and retrieval | বাংলা explanation, citations, uncertainty | no invented rule |
| Action | selected mismatch and intent | validated draft proposal | no submit/approve |

## ৩. OCR ও extraction

Prelinked structured records আগে ব্যবহার; OCR কেবল authorized attachment-এর জন্য। MIME/signature/size validation Phase 2 gateway-তে; image rotation, page segmentation, বাংলা/English OCR benchmark করে engine নির্বাচন। প্রস্তাবিত Tesseract/PaddleOCR adapter; version ও language pack pin। Field extraction schema: documentType, fieldKey, rawText, pageIndex, bbox, confidence, sourceChecksum, extractionVersion, reviewStatus। LLM output JSON schema দিয়ে validate; invalid response retry সীমিত, তারপর review। OCR confidence probability of truth নয়। Low confidence/blank/ambiguous date কখনো silently fill নয়। Original attachment private storage-তে; OCR text log নয়।

## ৪. Matching ও normalization

Unicode NFC, whitespace, বাংলা/English digits, punctuation, controlled title/abbreviation mapping; name order ও transliteration আলাদা features। BRN/NID string exact match; dates explicit format; ambiguous date unknown; address change contextual। Name similarity (edit distance/token similarity) candidate signal মাত্র। Threshold field-specific, validation set দিয়ে calibrate; arbitrary 0.9 কে accuracy বলা যাবে না।

| উদাহরণ | প্রত্যাশিত আচরণ |
|---|---|
| Md. Karim / Mohammad Karim | সম্ভাব্য spelling variation; raw দুটো দেখাও |
| Abdul Karim / Abdul Rahim | গুরুত্বপূর্ণ mismatch candidate |
| 1985 / 1958 | DOB mismatch; কোনটি সঠিক ঘোষণা নয় |
| missing NID | missing/optional; fraud নয় |
| পুরোনো/নতুন ঠিকানা | context/issue date দেখাও; বৈধ পরিবর্তন হতে পারে |
| একই নাম দুই নাগরিক | identifier দিয়ে পৃথক রাখো |

Output: comparisonId, engineVersion, inputVersions, fieldKey, left/right documentId/version/rawValue, normalizedValues, classification, scoreType, score nullable, reasons[], evidenceRefs[], reviewRequired। Classification: CONSISTENT, SPELLING_VARIATION, CRITICAL_MISMATCH, MISSING_INFORMATION, REVIEW_REQUIRED; relationship unresolved আলাদা। Phase 2 DTO mapping audit করে reconcile।

## ৫. Neo4j family graph

Citizen node stable citizen_id; PARENT_OF edge source birth version ও relation; SPOUSE_OF canonical pair marriage source/status। Unique citizen constraint; idempotent projection; source version ও sync watermark। siblings = common resolved parent, dedup; children reverse parent; self/father/mother/siblings/spouse/children only। Missing/conflicting references unresolved; no guessed edge; no grandparents traversal। PostgreSQL থেকে rebuild; stale graph হলে status ও canonical fallback, silent stale result নয়। Query parameterized; authorized projection subset only; relationship access private document access নয়। Test half-siblings, multiple children, duplicate references, inactive marriage, self-loop, cycle, missing parent, unauthorized access।

## ৬. Dependency ও proactive verification

নথি ব্যবহারের আগেই service readiness check: passport, education/job preparation, child registration demo। Reviewed prerequisite graph node = document/field/service; edge = source-backed dependency with source version। Topological ordering; cycle হলে manual review। BRN সব field-এর truth নয়; majority vote নয়। একই ভুল একাধিক নথিতে কপি হলে correlated evidence হিসেবে দেখাও। নতুন নথির preflight simulation-এ candidate input compare; সরকারি issuance নয়। Approval পর impacted comparisons stale করে পুনরায় চালাও; অন্য নথি auto-correct নয়।

## ৭. RAG knowledge base

Source record: sourceId, title, issuingAuthority, URL/reference, published/effective date, retrievedAt, checksum, locale, reviewStatus, reviewer, reviewedAt, version, supersedes। Admin draft→reviewed→published→retired; only reviewed active chunks retrieval। Chunk source/page/section metadata, embedding model/version, pgvector index; hybrid lexical/vector retrieval, top-k configurable; rerank optional। Source change reindex; old citations preserved for audit। Conflicting rules বা missing source হলে “যাচাইকৃত নির্দেশনা পাওয়া যায়নি”; fee/time/office/legal requirement বানানো নয়। Prompt injection in documents treated as data; retrieval never grants permissions। No real citizen data sent to external model without authorized deployment policy; demo synthetic only।

## ৮. Setu Ask Mode

UI `/dashboard/assistant`: question, selected own document/mismatch, response, evidence cards, source links, uncertainty, next steps। Spring Boot derives actor/consent, selects minimum context; Python receives scoped IDs and raw allowed fields only। Answer schema: answerBn/En, evidenceRefs, sourceRefs, limitations, suggestedActions, mode, engineVersion। User asks passport readiness → compare own records → explain mismatch → reviewed guidance → offer draft। If unrelated citizen requested deny; no hidden cross-family disclosure। LLM timeout/invalid schema → deterministic evidence summary with explicit fallback label।

## ৯. Action Mode ও LangGraph

Nodes: authorize context → classify intent → retrieve comparison → retrieve guidance → generate proposal → validate target field/version → return preview → citizen confirmation handled by Spring Boot। Checkpoint by conversation/request ID, bounded steps/time, no secrets in state। Draft creation requires explicit citizen intent; actual case ID from Phase 2 API; user edits draft, adds evidence, explicitly submits separately। Never auto-submit, approve, reject, refer, alter consent or document। Stale input version → refresh/review। Retry idempotent; duplicate tool call returns same draft।

## ১০. MCP tools

Proposed allowlist: get_my_documents, get_my_mismatches, get_authorized_family_summary, get_reviewed_guidance, get_my_case_status, propose_draft। Tool schema strict, actor scope server-issued, timeout, audit request ID, no arbitrary SQL/file/network tool। Draft persistence via authorized Spring Boot endpoint only; no generic write tool। Admin `/admin/mcp` shows enabled tools, health, last failure, mode; never show tokens। If MCP absent label planned; do not simulate successful live invocation।

## ১১. API ও persistence integration

Phase 2 public API `/api/v1/me/comparisons`, `/me/mismatches/{id}/guidance`, `/me/assistant/ask`, `/me/assistant/drafts`, `/officer/cases/{id}/analysis`, `/admin/ai/status`, `/admin/ai/evaluations`, `/admin/knowledge` remain stable। Internal proposed FastAPI `/internal/compare`, `/internal/extract`, `/internal/guidance`, `/internal/assistant/ask`, `/internal/assistant/propose`, `/health` service-authenticated, schema version, request ID, deadline; no browser direct access। Spring Boot persists comparison snapshot, mismatch evidence, model/engine version, guidance source refs, evaluation run metadata; no raw secrets or full prompts in audit। New migrations additive; existing case/notification contract unchanged।

## ১২. Frontend mapping

| Screen | AI integration |
|---|---|
| Citizen dashboard | authorized mismatch counts, stale/pending status |
| Documents/detail | raw field, extraction confidence and provenance where available |
| Family/detail | immediate graph, unresolved references, no private relatives' records |
| Verification/detail | raw comparison, reasons, score meaning, refresh |
| Guidance/services | reviewed source, dependency steps, unavailable state |
| Setu Ask/Action | citations, preview, real draft ID, confirmation |
| Application/detail | selected mismatch evidence snapshot, status |
| Officer comparison/AI report | source versions, uncertainty, evidence, no automatic decision |
| Admin AI/evaluation | actual run counts, model version, failures |
| Admin knowledge/RAG/MCP | review/index/tool status, permissions |

## ১৩. Evaluation ও acceptance

Reported existing 242 synthetic rule cases (68 consistent, 65 critical, 109 spelling) are baseline report only; rerun and preserve raw results. Separate training/calibration and held-out evaluation; no leakage. Report confusion matrix, per-class precision/recall/F1, abstention coverage, OCR field exact match/CER, graph edge precision/recall, citation support, unauthorized access failures, latency p50/p95। Original pilot goals 80% early detection, >90% officer-confirmed flags, 50% review time reduction are future targets, not synthetic results। Test regional names, বাংলা/English variants, rural/urban synthetic cohorts without inventing demographic attributes; report limitations।

| ID | Acceptance |
|---|---|
| A3-01 | raw values unchanged after normalization |
| A3-02 | spelling and critical cases distinguished; uncertain abstains |
| A3-03 | OCR invalid/low confidence requires review |
| A3-04 | graph only immediate members, source-backed, dedup |
| A3-05 | no unauthorized family/document context |
| A3-06 | dependency cycle/missing source handled |
| A3-07 | RAG citation points to reviewed exact version |
| A3-08 | injection cannot trigger tools or expose records |
| A3-09 | Ask Bengali answer grounded in evidence |
| A3-10 | Action real draft ID, no auto-submit |
| A3-11 | stale version and retry safe |
| A3-12 | AI outage clear fallback, manual case works |
| A3-13 | admin metrics actual evaluation output |
| A3-14 | passport readiness to officer report end-to-end |

## ১৪. Implementation order ও delivery

Audit `services/ai/`, dataset/evaluate scripts, Phase 2 adapter; preserve baseline. Implement comparison contract → OCR adapter → graph projection → reviewed knowledge/index → dependency → Ask → Action/LangGraph/MCP → UI → evaluation/security/E2E। Each milestone test and report exact commands. Proposed dependencies and thresholds must be recorded after repository audit; no model downloads or paid API assumptions without configuration. Deliver schema, source register, model card, evaluation report, failure traces, setup guide, API mapping and DELIVERY_REPORT.md. No push/deploy. Phase 3 completion only after actual integrated tests; planned adapters remain labelled planned.
