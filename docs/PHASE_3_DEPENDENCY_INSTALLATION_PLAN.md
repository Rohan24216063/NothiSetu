# NothiSetu — Phase 3 Dependency Installation Plan (Revised — Cloud LLM)

**Status:** Local Ollama & Qwen2.5/BGE-M3 downloads **CANCELLED**. Ready for owner approval on Tesseract, isolated `pgvector`, and Embedding Provider.

## 1. OpenCode Zen Cloud LLM Verification Findings
- **Endpoint:** OpenAI-compatible `/chat/completions` at `https://opencode.ai/zen/v1` (legacy Zen) or `https://opencode.ai/inference/openai/v1` (OpenCode Console).
- **Model ID:** `deepseek-v4.1-flash-free` (or `opencode/deepseek-v4.1-flash` depending on Console gateway routing).
- **CRITICAL External API Restriction:** OpenCode Zen free-tier promotional models are typically restricted to **native use inside the official OpenCode client/TUI**. External programmatic API calls from custom apps may be blocked (HTTP 401/403) unless backed by an OpenCode Console API key with pay-as-you-go balance or subscription.
- **Privacy Restriction:** Free-tier hosted inputs may be used for provider evaluation/improvement. **Only synthetic, sanitized, non-PII context** may ever be sent (never real NIDs, BRNs, phone numbers, or raw documents).
- **Implementation:** `services/ai/providers.py` now implements `call_opencode_zen(...)` with `LLM_PROVIDER`, `LLM_BASE_URL`, `LLM_MODEL`, `LLM_API_KEY`, `AI_TIMEOUT_SECONDS=90`, `AI_MAX_OUTPUT_TOKENS=1024`, `AI_ALLOW_MOCK_FALLBACK=false`, and Phase 4 `tools` parameter support.

## 2. Recommended Multilingual Embedding Providers (Bengali + English)
DeepSeek chat models do **not** provide embeddings. Recommended free/low-cost options (TF-IDF lexical retrieval remains preserved):
1. **Google Gemini `text-embedding-004`** (Recommended): 768-dim, free tier via Google AI Studio API key, strong Bengali + English semantic retrieval.
2. **Cohere `embed-multilingual-v3.0`**: 1024-dim, free trial tier, strong multilingual retrieval.
3. **Hugging Face Inference API (`BAAI/bge-m3`)**: 1024-dim, free rate-limited tier, open weights.

## 3. Tesseract OCR & Isolated pgvector (Retained)
- **Tesseract OCR (`ben` + `eng`):** `winget install --id UB-Mannheim.TesseractOCR -e` (~150 MB) + `pip install pytesseract fastapi`.
- **Isolated pgvector (`nothisetu-vector-db`):** `pgvector/pgvector:pg16` on `127.0.0.1:5434->5432`, DB `nothisetu_ai`, dedicated volume `nothisetu_vector_pgdata` (all existing DBs untouched).
