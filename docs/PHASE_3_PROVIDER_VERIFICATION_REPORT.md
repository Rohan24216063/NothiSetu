# NothiSetu — Phase 3 Provider Verification Report

Date: 2026-12-25

## 1. Installed & Live-Verified Infrastructure

### A. Tesseract OCR (`UB-Mannheim.TesseractOCR`)
- **Executable:** `C:\Program Files\Tesseract-OCR\tesseract.exe`
- **Version:** `tesseract v5.4.0.20240606` (`pytesseract` + `Pillow` + `pypdf` installed)
- **Installed Languages:** `eng`, `osd` (note: `ben.traineddata` can be added to `C:\Program Files\Tesseract-OCR\tessdata\` for Bengali OCR)
- **Live Extraction Test (`extract_live_ocr` on synthetic PNG):**
  - `status`: `EXTRACTED_CANDIDATE`
  - `engine`: `tesseract-live`
  - `rawText`: `Name: Pahima Akter\n\nDOB 1996-04-14`
  - `authoritativeOverwrite`: `False`

### B. Isolated pgvector Database (`nothisetu-vector-db`)
- **Image:** `pgvector/pgvector:pg16` (`mem_limit: 512m`)
- **Endpoint:** `127.0.0.1:5434` (`nothisetu_ai`, dedicated volume `nothisetu_nothisetu_vector_pgdata`)
- **Extension Verified:** `vector 0.8.2` (`CREATE EXTENSION IF NOT EXISTS vector`)
- **Schema Created:** `knowledge_chunks` (`embedding vector(768)`, `embedding_provider`, `embedding_model`, `embedding_dim`, `source_id`, `version`, `locale`, `review_status`)
- **Protection Verified:** `nothisetu-postgres` (5433), `nothisetu_canonical`, `nothisetu`, `nothisetu_test_pg`, and `campus-retail-db` (5432) are 100% untouched.

### C. Cloud LLM & Embedding Providers (`services/ai/providers.py`)
- **OpenCode Zen:** `call_opencode_zen(...)` (`LLM_PROVIDER=opencode_zen`, `LLM_BASE_URL=https://opencode.ai/zen/v1`, `LLM_MODEL=deepseek-v4.1-flash-free`)
- **Google Gemini LLM:** `call_gemini_llm(...)` (`GEMINI_LLM_MODEL=gemini-2.5-flash`)
- **Google Gemini Embeddings:** `generate_gemini_embedding(...)` (`EMBEDDING_MODEL=gemini-embedding-001`, 768-dim)
- **Outbound Privacy Guard:** `sanitize_outbound_text(...)` automatically redacts 17-digit BRNs, 10–13-digit NIDs, and `01XXXXXXXXX` mobile numbers before any external API call.
- **Python Unit Tests:** **5/5 PASSED** (`0.008s`).

## 2. Local API Key Configuration (For Owner)
Set these in your local environment (never commit to Git) to run live cloud LLM & embedding tests:
```powershell
$env:LLM_API_KEY = "<your-opencode-zen-key>"
$env:GEMINI_API_KEY = "<your-google-ai-studio-key>"
```
Once set, run live verification against `services/ai/providers.py`.


---

## 3. Cloud LLM Provider Live Verification Update

### A. OpenCode Zen (`deepseek-v4.1-flash-free`)
- **Status:** **BLOCKED / NOT OPERATIONAL** (HTTP 403 returned for all 4 live external API tests: English, Bengali, Structured JSON, Tool Calling).
- **Disposition:** Provider code preserved in `services/ai/providers.py`; not treated as operational; paid billing not activated.

### B. Alysis Code (`0.18.11`, Free Plan, `gpt-6-luna`)
- **Owner Live CLI Verification (Isolated Temp Dir):**
  - English (`ALYSIS_LLM_OK`): **PASS** (52s)
  - Bengali response: **PASS** (8s)
  - Prompted JSON (`status`, `language`, `message`): **PASS** (6s)
- **Programmatic Adapter Implemented:** `call_alysis_llm(...)` in `services/ai/providers.py` + `services/ai/verify_alysis.py` using `alysis run --instruction-stdin --mode readonly --persona ask --no-subagents --no-log --no-stream --max-steps 1 --deadline-seconds`, `shell=False`, isolated temp directory outside the project, and outbound PII redaction (`sanitize_outbound_text`).
- **Honest Limitations:** Establishes CLI-based cloud inference only; does **not** establish native structured output, native tool calling, direct REST API access, production readiness, or embedding support.

### C. Requirement Status Summary
- **IMPLEMENTED_AND_TESTED:** `compare.py` (242/242), `evaluate_extended.py` (8/8), `normalizer.py`, `knowledge_rag.py` (TF-IDF), `setu_ask.py` (grounded + injection refusal), `http_server.py`, `AiIntegrationController.java` (10/10 PostgreSQL 16.14 tests), Tesseract 5.4.0 `eng` live OCR, `nothisetu-vector-db` (`vector 0.8.2` + `knowledge_chunks`).
- **PARTIAL:** Alysis CLI adapter (`call_alysis_llm` + `verify_alysis.py` ready for owner's Alysis-configured PowerShell), Tesseract Bengali (`ben.traineddata` pending).
- **BLOCKED (External):** OpenCode Zen (HTTP 403), Gemini Embeddings (`GEMINI_API_KEY` not yet configured).


---

## 4. Alysis Extended Live Verification & Root Cause Diagnostics

- **Owner Run (`python services/ai/verify_alysis.py all`):** **2/5 PASS**
  - `TEST_1_ENGLISH`: PASS (`17205ms`)
  - `TEST_2_EN_TO_BN`: FAIL (`ALYSIS_PROCESS_EXIT_ERROR_1`, `26123ms`, `stderr=''`)
  - `TEST_3_BN_TO_BN`: FAIL (`ALYSIS_PROCESS_EXIT_ERROR_1`, `19037ms`, `stderr=''`)
  - `TEST_4_MIXED_BN_EN`: FAIL (`ALYSIS_PROCESS_EXIT_ERROR_1`, `24350ms`, `stderr=''`)
  - `TEST_5_PROMPTED_JSON_BN`: PASS (`14289ms`, `hasBangla=True`)
- **Diagnostic Finding:** Because `TEST_5_PROMPTED_JSON_BN` succeeded with `hasBangla=True` while the 3 plain-text Bengali tests failed with `exitCode=1` and empty `stderr`, the root cause is **unresolved** until sanitized `stdout` from failed executions is captured.
- **Code Upgrades Applied:**
  - `services/ai/providers.py`: Now captures `stdoutRedacted`, `stderrRedacted`, `stdoutBytes`, `stderrBytes` on nonzero exits, classifies errors using combined `stderr + stdout`, and provides `validate_bilingual_json_response(...)` (rejecting malformed JSON, missing fields, and invented citation IDs).
  - `services/ai/test_ai_service.py`: **6/6 unit tests PASS** (added regression tests for stdout-only errors, JSON validation, citation allowlisting, and PII redaction).
- **Next Diagnostic Command (Owner PowerShell):**
  ```powershell
  cd C:\Users\Hp\OneDrive\Desktop\Nothisetu
  python services\ai\verify_alysis.py diag
  ```


---

## 5. Confirmed Root Cause & Security Isolation Finding (Alysis CLI)

- **Confirmed Root Cause (`verify_alysis.py diag`):**
  - `stdoutRedacted` revealed: `Running 1 step(s): List Files. List Files failed: Tool failed: Cannot resolve the Windows ProgramData location. step_budget_error: max_steps exceeded`.
  - UTF-8 encoding was **not** the root cause. Two factors caused the failure: (1) `ProgramData`, `ALLUSERSPROFILE`, and `SystemDrive` were omitted from the minimized child environment allowlist, and (2) Alysis behaved as a coding agent attempting `List Files` when the prompt did not supply self-contained facts.
- **Confirmed Security Limitation:** Even with `--mode readonly --persona ask --no-subagents`, Alysis still attempted `List Files` — proving CLI `--mode readonly` alone does **not** establish tool-free inference isolation for production Setu Ask.
- **Fixes Applied:**
  - Added `PROGRAMDATA`, `ALLUSERSPROFILE`, `SYSTEMDRIVE` to `WINDOWS_OS_ENV_ALLOWLIST` in `build_alysis_child_env()` (unit-tested to exclude `LLM_API_KEY`, `GEMINI_API_KEY`, `DB_PASSWORD`).
  - Added markdown code-fence stripping and 5-stage JSON validation diagnostics (`RESPONSE_EXTRACTION_SUCCESS`, `JSON_PARSE_SUCCESS`, `SCHEMA_VALIDATION_SUCCESS`, `LANGUAGE_VALIDATION_SUCCESS`, `CITATION_VALIDATION_SUCCESS`) to `validate_bilingual_json_response(...)`.
  - Updated `verify_alysis.py` to a 2-request bounded self-contained retest.
  - Python Unit Tests: **6/6 PASSED**.


---

## 6. Latest Live Retest & Deterministic JSON Diagnostics

- **Owner Run (`python services/ai/verify_alysis.py`):** **1/2 PASS**
  - `TEST_1_BN_SELF_CONTAINED`: **PASS** (`15132ms`, `len=813`, `hasBangla=True`) — confirms the `ProgramData` child-env fix + self-contained instruction resolved `ALYSIS_EXIT_1`.
  - `TEST_2_JSON_BN_SELF_CONTAINED`: **FAIL** (`16110ms`, `hasBangla=True`, `code=ALYSIS_INVALID_JSON`, `reason=json_decode_error:Invalid control character at`, `RESPONSE_EXTRACTION_SUCCESS=True`, `JSON_PARSE_SUCCESS=False`).
- **Fixes Applied Before Next Cloud Retest:**
  - `services/ai/providers.py`: Added ANSI escape sequence stripping (`\x1b\[[0-9;]*[A-Za-z]`) and exact `JSONDecodeError` repr diagnostics (`pos`, `lineno`, `colno`, `codePoint`, `windowRepr`, `extractedLen`, `rawStdoutBytes`) without ever using `json.loads(strict=False)`.
  - `services/ai/test_ai_service.py`: Added deterministic local regression tests for ANSI-wrapped JSON, unescaped control characters (`U+000A`), banner-only Bengali rejection, and credential exclusion (**6/6 PASS**).
  - `services/ai/verify_alysis.py`: Updated to a bounded 2-request single-line JSON retest (`TEST_1_JSON_BN`, `TEST_2_JSON_MIXED_BN_EN`).


---

## 7. Alysis CLI Final Disposition & Gemini REST API Readiness

- **Bounded Live JSON Retest (`python services/ai/verify_alysis.py`):** **0/2 PASS**
  - `TEST_1_JSON_BN`: FAIL (`13452ms`, `ALYSIS_INVALID_JSON`, `pos=78`, `col=79`, `codePoint=U+000D`, `'ব কর্মকর্তা চূড়ান্ত\r\nসিদ্ধান্ত দেন।","c'`)
  - `TEST_2_JSON_MIXED_BN_EN`: FAIL (`12579ms`, `ALYSIS_INVALID_JSON`, `pos=134`, `col=135`, `codePoint=U+000D`, `'িখ 1996-04-24—তারিখ \r\nদুটি মেলে না, তাই '`)
- **Final Classification (Alysis CLI):**
  - Provider Classification: **`EXPERIMENTAL_CLI_PROVIDER`**
  - Production Integration Status: **`BLOCKED_UNVERIFIED_TRANSPORT_OR_ISOLATION`** (literal `U+000D` CRLF injected inside quoted JSON strings + previously confirmed unintended `List Files` coding-agent tool attempt).
  - Adapter (`call_alysis_llm`) preserved in `services/ai/providers.py` for future evaluation; further CLI production attempts suspended.
- **Recommended Official REST Alternative (Google Gemini):**
  - `services/ai/verify_gemini.py` prepared for direct HTTPS REST verification of `gemini-2.5-flash` (Bengali/English LLM) and `gemini-embedding-001` (768-dim embeddings matching `knowledge_chunks.embedding vector(768)` in `nothisetu-vector-db`).
  - Status: **BLOCKED (Awaiting local `GEMINI_API_KEY`)**.


---

## 8. Live Google Gemini (`gemini-3.1-flash-lite` + `gemini-embedding-001`) & pgvector Verification

- **LLM (`gemini-3.1-flash-lite`) Live Verification (`verify_gemini.py`):** **5/5 PASS**
  - `TEST_1_ENGLISH`: **PASS**
  - `TEST_2_BENGALI`: **PASS**
  - `TEST_3_NATIVE_JSON_BN` (`responseMimeType: application/json`): **PASS**
  - `TEST_4_NATIVE_FUNCTION_CALLING` (harmless synthetic `functionDeclarations`): **PASS**
  - `TEST_5_EMBEDDING_768` (`gemini-embedding-001`, `RETRIEVAL_DOCUMENT` + `RETRIEVAL_QUERY`): **PASS (`dim=768, finite=True`)**
- **Live pgvector Ingestion & Hybrid Retrieval (`pgvector_rag.py` on `nothisetu-vector-db:5434`):**
  - Idempotent ingestion: `{'ok': True, 'ingested': 4, 'totalChunksInPgvector': 4}`
  - `HYBRID_BN` (`NID পিতার নাম বানান সংশোধন কীভাবে করব?`): `mode: hybrid-lexical-and-pgvector`, top semantic hit `KB-DEMO-001` (`cosineSimilarity: 0.7866`) + lexical `0.5188`
  - `HYBRID_EN` (`Passport date of birth mismatch review`): `mode: hybrid-lexical-and-pgvector`, top semantic hit `KB-DEMO-002` (`cosineSimilarity: 0.7929`) + lexical `0.6594`
- **Regression Suite:** Python unit tests **6/6 PASS**, 242-case baseline **242/242 (1.0000)**, 8-case extended **8/8 (1.0000)**.
- **Remaining Minor Items:** `ben.traineddata` for Bengali Tesseract OCR (English `eng` Tesseract 5.4.0 live verified) and optional Neo4j graph projection (PostgreSQL `parent_refs` 7,600 + `marriages` 394 authoritative).
