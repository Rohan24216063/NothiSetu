# NothiSetu `v1.0.0` — Final Interactive Demonstration Checklist

- [x] **Docker Dependencies Healthy:** `nothisetu-postgres` (`5433`), `nothisetu-vector-db` (`5434`), `nothisetu-neo4j` (`7474`/`7687`) — `campus-retail-db` (`5432`) untouched.
- [x] **Live Services Running:** Frontend `http://localhost:3000` (`live` mode), Backend `http://localhost:8080`, FastAPI AI `http://127.0.0.1:8090`.
- [x] **Homepage (`/`):** Synthetic demo notice visible, 6 document cards functional, `driving-licence` returns `404`, BN↔EN toggle persists.
- [x] **Citizen Login (`/login`):** Log in as `cz-0001` (NID `1000000000`, mid-7 `7100000`, mock OTP `123456`) → HttpOnly `NS_SESSION` cookie issued.
- [x] **Citizen Documents & Family (`/dashboard/documents`, `/dashboard/family`):** Immutable raw fields & evidence-based immediate family links (no private family doc leak).
- [x] **Live Setu Ask (`/dashboard/assistant`):** Bengali & English questions answered live via `gemini-3.1-flash-lite` with `[KB-DEMO-*]` citations; prompt injection refused.
- [x] **Setu Action Draft (`/dashboard/assistant` → Action Draft tab):** Persistent `DRAFT` only (`autoSubmitted: false`), requires explicit citizen preview & confirmation.
- [x] **Officer Portal (`/officer/login` → `/officer/cases`):** Review assigned cases, request evidence, refer, reject, or approve with mandatory reason (atomic document v2).
- [x] **Admin Portal (`/admin/login` → `/admin`, `/admin/ai`, `/admin/mcp`, `/admin/audit`):** Live 5,000-citizen metrics, Gemini status, 6 allowlisted MCP tools, append-only audit log.
- [x] **Canonical Integrity & Release Backup:** `5,000` citizens intact; `backups/nothisetu_v1.0.0_release_backup.zip` (`218` files, SHA-256 verified) ready.
