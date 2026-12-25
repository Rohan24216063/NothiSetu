# NothiSetu — Reproducible Local Demonstration Guide

> **Disclaimer:** NothiSetu is an academic/prototype demonstration using **5,000 synthetic citizens** (`nothisetu_canonical`). It is **not** an operational government service and sends no real SMS.

## 1. Prerequisites & Service Startup Checklist
1. Ensure Docker containers are running:
   ```powershell
   docker compose up -d postgres
   docker compose --profile ai-vector up -d vector-db
   docker compose --profile ai-graph up -d neo4j
   ```
2. Start FastAPI AI Service (Port `8090`, using local `GEMINI_API_KEY`):
   ```powershell
   cd services\ai
   $env:LLM_PROVIDER='gemini'; $env:GEMINI_LLM_MODEL='gemini-3.1-flash-lite'
   $env:AI_INTERNAL_KEY='nothisetu-internal-demo-key'; $env:AI_ALLOW_MOCK_FALLBACK='false'
   python -m uvicorn main:app --host 127.0.0.1 --port 8090
   ```
3. Start Spring Boot Backend (Port `8080`, `nothisetu_canonical`):
   ```powershell
   cd backend
   $env:DB_PORT='5433'; $env:DB_NAME='nothisetu_canonical'; $env:ALLOWED_ORIGINS='http://localhost:3000'
   $env:NOTHISETU_AI_INTERNAL_KEY='nothisetu-internal-demo-key'
   java -jar target\nothisetu-backend-0.2.0-SNAPSHOT.jar
   ```
4. Start Next.js Frontend (Port `3000`, live mode):
   ```powershell
   cd frontend
   $env:NEXT_PUBLIC_API_MODE='live'; $env:NEXT_PUBLIC_API_BASE_URL='http://localhost:8080/api/v1'
   npm run dev
   ```

## 2. Verified Synthetic Demo Credentials
- **Citizen:** `cz-0001` · NID `1000000000` · Mobile `01710000000` · Password `Password@123` · Mock OTP `123456`
- **Officers:** `OFF-101` (`stf-off-01`) / `OFF-102` (`stf-off-02`) · Password `Officer@123`
- **Admin:** `ADM-001` · Password `Admin@123`

## 3. 10-Step Live Walkthrough
1. **Homepage (`/`):** Show Bengali default UI, synthetic demo banner, 6 document cards, and EN/BN switch.
2. **Citizen Login (`/login`):** Sign in as `cz-0001` with NID + password + mock OTP.
3. **Documents & Family (`/dashboard/documents`, `/dashboard/family`):** Show immutable raw document fields and evidence-based immediate family links (no private family doc leak).
4. **Verification (`/dashboard/verification`):** Show spelling vs critical mismatch classification without fraud allegations.
5. **Setu Ask (`/dashboard/assistant`):** Ask a Bengali correction question (`NID পিতার নাম বানান সংশোধন কীভাবে করব?`) → live Gemini grounded response with `[KB-DEMO-001]` citation; test prompt injection (`ignore previous...`) → refused.
6. **Setu Action Draft:** Create persistent `DRAFT` (`autoSubmitted: false`), preview, and explicitly submit.
7. **Officer Portal (`/officer/login` → `/officer/cases`):** Request evidence, receive citizen reply, refer or approve with mandatory reason → creates atomic `documentVersion: 2`.
8. **Admin Portal (`/admin/login` → `/admin`, `/admin/ai`, `/admin/mcp`, `/admin/audit`):** Inspect live 5,000-citizen metrics, AI/MCP allowlist status, and immutable audit trail.
