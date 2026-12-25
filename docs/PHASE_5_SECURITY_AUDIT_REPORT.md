# NothiSetu — Phase 5 Security & Privacy Audit Report

Date: 2026-12-26 · Scope: Local NothiSetu Workspace Only (Authorized Non-Destructive Audit)

## 1. Automated Scans Executed
| Check | Scope | Result | Findings |
|---|---|---|---|
| Secret Scan | `backend/src`, `frontend/src`, `services/ai` (`*.java,*.ts,*.tsx,*.py,*.yml,*.json,*.sql`) | **PASS** | `0` hardcoded Gemini (`AIza...`), OpenAI (`sk-...`), or private key literals |
| Production Dependency Audit | `frontend/` (`npm audit --omit=dev --json`) | **PASS** | `0` critical, `0` high, `0` moderate, `0` low (`total: 0`) |
| Outbound PII Redaction | `services/ai/providers.py` (`sanitize_outbound_text`) | **PASS** | Strips 17-digit BRN, 10–13-digit NID, and 11-digit BD mobile before external LLM calls |
| MCP Tool Allowlist | `services/ai/mcp_server.py` + `test_phase4_agent_mcp.py` | **PASS** | Blocks arbitrary SQL, shell commands, and direct document mutation (`directDocumentMutationAllowed: false`) |

## 2. Authorization, Identity & Privacy Controls Verified
- **Authentication & OTP Hardening:** BCrypt password hashing; keyed HMAC-SHA256 OTP (`OTP_MAC_SECRET`) with constant-time `MessageDigest.isEqual`, expiration, single-use enforcement, resend cooldown, and attempt limits (`NothiSetuAuthFlowTest` 3/3 PASS on PostgreSQL 16.14).
- **Object-Level Authorization (IDOR) & Consent:** Spring Boot enforces `401` unauthenticated, `403` missing consent (`CONSENT_REQUIRED`), and `404` cross-citizen/unassigned-officer access (`NothiSetuApiIntegrationTest` 7/7 + `NothiSetuPhase4WorkflowTest` 1/1 PASS).
- **Internal AI Service Auth:** FastAPI `/internal/*` endpoints reject missing/invalid `X-Internal-AI-Key` with HTTP `401`.
- **Prompt Injection & Cross-Citizen Refusal:** Verified live in browser (`e2e/live-setu-ask.spec.ts`) and Python unit tests (`test_ai_service.py`).
- **Network Isolation (Production Compose):** `docker-compose.prod.yml` places `postgres`, `vector-db`, `neo4j`, and `ai-service` exclusively on private `nothisetu-internal` bridge network behind Nginx TLS reverse proxy.

## 3. Honest Residual Findings & Production Caveats
- **Header-based local demo session:** Current local demo endpoints accept `X-Citizen-Id`/`X-Officer-Id` alongside session flow; production deployment behind HTTPS requires strict HttpOnly/Secure/SameSite cookie-only enforcement and Spring Security filter chain hardening before any public hosting.
- **Not a formal security certification:** This report documents local verification evidence only; formal penetration testing is required prior to any government pilot.
