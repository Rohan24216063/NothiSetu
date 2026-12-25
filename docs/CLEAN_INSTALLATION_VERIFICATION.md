# NothiSetu — Clean Installation & Reproducibility Verification

Date: 2026-12-26 · Working Directory: `C:\Users\Hp\NothiSetu-Final` (`fix/ci-verification`)

## 1. Clean-Checkout Reproduction Steps Verified
| Step | Command / Artifact | Actual Verified Result |
|---|---|---|
| 1. Environment Template | `.env.example` | Present; placeholders only, zero real secrets |
| 2. Synthetic Dataset Generation | `python scripts/generate_dataset.py` | **PASS** — `5,000` citizens, `11,985` docs, `4,086` phone links, `394` married pairs, `242` eval cases (`seed=20261225`) |
| 3. Synthetic Dataset Validation | `python scripts/validate_dataset.py` | **PASS** — `unique_brns=5000`, `unique_nids=3269`, `birth_records=5000`, `total_docs=11985`, `eval_cases=242`, `0` driving licence |
| 4. Frontend Clean Install & Build | Remove `.next/` → `npm ci` → `typecheck` → `lint` → `build` → `audit` | **PASS** — 0 TS/ESLint errors, 48/48 routes, 0 prod vulnerabilities |
| 5. Backend Clean PostgreSQL 16 + Flyway V1–V6 | `mvn -B verify "-Dsurefire.runOrder=reversealphabetical"` (`nothisetu_test_pg`) | **PASS** — 12/12 tests passed (`BUILD SUCCESS`) |
| 6. Python AI Evaluation & Unit Suite | `evaluate.py` + `evaluate_extended.py` + `unittest` | **PASS** — `242/242`, `8/8`, `10/10` (includes `pypdfium2+tesseract-live` & MCP JSON-RPC 2.0) |
| 7. Docker Compose Config Validation | `docker compose -f docker-compose.yml config --quiet` & `docker-compose.prod.yml config --quiet` | **PASS (`exit 0` both)** |

## 2. Generated Dataset vs Canonical Database Distinction
- **Freshly Generated JSON (`scripts/generate_dataset.py`):** Produces 5,000 citizens, 11,985 initial documents, 4,086 phone links, 394 marriages, and 242 held-out evaluation cases (`eval_ground_truth.json`).
- **Existing Canonical PostgreSQL Database (`nothisetu_canonical`):** Preserved completely untouched with `5,000` citizens, `11,985` documents, **`12,643` document versions** (including historical document revisions), `4,086` phone links, `7,600` parent references, `394` marriages, and Flyway `V6`.
- **Docker Config vs Production Runtime Distinction:** `docker-compose.prod.yml` syntax and networking are validated (`exit 0`); full 6-container simultaneous Docker image build was intentionally deferred on this low-memory host (~1.48 GB free RAM) and should run on a staging host with ≥8 GB free RAM.
