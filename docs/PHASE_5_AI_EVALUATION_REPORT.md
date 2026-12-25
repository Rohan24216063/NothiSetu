# NothiSetu — Phase 5 AI Evaluation Report

Date: 2026-12-26 · LLM: `gemini-3.1-flash-lite` · Embeddings: `gemini-embedding-001` (`768`-dim) · Vector DB: `pgvector 0.8.2` · OCR: `Tesseract 5.4.0` (`ben`+`eng`) · Graph: `Neo4j 5.26 Community`

## 1. Document Comparison Engine (`services/ai/compare.py`)
- **242-Case Held-Out Synthetic Ground Truth (`python services/ai/evaluate.py`):** **242 / 242 (1.0000)**
  - `consistent`: `tp=68, fp=0, fn=0, precision=1.000, recall=1.000`
  - `critical_mismatch`: `tp=65, fp=0, fn=0, precision=1.000, recall=1.000`
  - `spelling`: `tp=109, fp=0, fn=0, precision=1.000, recall=1.000`
- **8-Case Independent Extended Evaluation (`python services/ai/evaluate_extended.py`):** **8 / 8 (1.0000)** (BN/EN transliteration, DOB mismatch, `incomplete` missing-field detection).

## 2. Google Gemini Live Provider Verification (`verify_gemini.py`)
- **5 / 5 PASS:** English generation, Bengali generation, native structured JSON, native function calling (harmless synthetic declaration), and `gemini-embedding-001` 768-dim finite embeddings.
- **Billing & Fallback Guardrails:** `AI_ALLOW_MOCK_FALLBACK=false`, `AI_ALLOW_PAID_FALLBACK=false`. Inactive alternative providers (`opencode_zen` HTTP 403; `alysis` CLI `EXPERIMENTAL_CLI_PROVIDER`) remain disabled.

## 3. RAG & Abstention Evaluation
- **Lexical TF-IDF (`knowledge_rag.py`, 6 labeled queries):**
  - Exact BN/EN hits (`KB-DEMO-001`, `KB-DEMO-002`): **2/2 PASS**
  - Out-of-scope / Irrelevant queries (`weather in Mars`, `বিমান টিকেট ডিসকাউন্ট`): **2/2 ABSTAINED (`[]`)** — zero fabricated citations.
  - Paraphrased English queries (`BRN-only mother phone`, `family privacy`): lexical TF-IDF missed token overlap (`0/2`), confirming why **pgvector 768-dim Hybrid RAG (`pgvector_rag.py`)** is used for semantic retrieval.
- **pgvector Hybrid RAG (`nothisetu-vector-db`, 4/4 reviewed chunks):** Live BN (`0.7866`) and EN (`0.7929`) semantic+lexical hybrid retrieval **PASS**. Cosine similarity is reported strictly as a retrieval score, not factual certainty.

## 4. OCR, Family Graph & Agent/MCP Suite
- **Tesseract OCR (`v5.4.0`, `ben`+`eng`):** Verified live on PNG & JPEG (`lang=ben+eng`, `authoritativeOverwrite=False`); unsafe MIME and low-confidence inputs cleanly flagged `REVIEW_REQUIRED`. Known limitation: scanned-PDF rasterization requires Poppler (`pdf2image`) on Windows.
- **Neo4j Family Graph Projection (`nothisetu-neo4j`):** Exact parity with PostgreSQL — **`5,000` Citizen nodes, `7,600` `PARENT_OF`, `394` `SPOUSE_OF`, `0` self-loops**.
- **Python Unit & Agent/MCP Suite (`python -m unittest discover -s services/ai -v`):** **8 / 8 PASSED (`1.427s`)**.
