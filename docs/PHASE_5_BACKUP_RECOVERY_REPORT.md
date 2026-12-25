# NothiSetu — Phase 5 Database Backup & Isolated Recovery Report

Date: 2026-12-26 · PostgreSQL `16.14` (`nothisetu-postgres`, port `5433`)

## 1. Backup & Restore Strategy
| Store | Backup Method | Recovery Method | Authority |
|---|---|---|---|
| Canonical PostgreSQL (`nothisetu_canonical`) | `pg_dump -U nothisetu -d nothisetu_canonical` | `psql` restore into clean DB + Flyway verification | **Authoritative Source of Truth** |
| Vector DB (`nothisetu_ai` on `5434`) | `pg_dump` or idempotent re-ingest (`pgvector_rag.py`) | Re-run reviewed knowledge chunk ingestion | Derived |
| Neo4j Graph (`nothisetu-neo4j` on `7687`) | Derived from PostgreSQL | Re-run idempotent `python services/ai/sync_neo4j.py` | Derived (Zero PII) |
| Legacy DB (`nothisetu`) | Pre-consolidation backup `backups/nothisetu_legacy_backup.sql` | Preserved untouched | Legacy Archive |

## 2. Actual Isolated Restore Verification (2026-12-26)
- **Backup Artifact:** `backups/nothisetu_canonical_phase5_backup.sql` (`10,541.7 KB`)
- **SHA-256 Checksum:** `CE4C97188003B93677029DB49CBF20B804A88CA65F57516F0AAA76BF8994CE95`
- **Backup Duration (`pg_dump`):** **2,728 ms (2.73 s)**
- **Isolated Restore Target:** `nothisetu_restore_test` (created fresh, verified, then dropped)
- **Restore Duration (`psql`):** **2,019 ms (2.02 s)**

### Post-Restore Integrity Parity
| Table / Metric | Source (`nothisetu_canonical`) | Restored (`nothisetu_restore_test`) | Status |
|---|---:|---:|---|
| `citizens` | 5,000 | **5,000** | EXACT MATCH |
| `documents` | 11,985 | **11,985** | EXACT MATCH |
| `document_versions` | 12,643 | **12,643** | EXACT MATCH |
| `phone_links` | 4,086 | **4,086** | EXACT MATCH |
| `parent_refs` | 7,600 | **7,600** | EXACT MATCH |
| `marriages` | 394 | **394** | EXACT MATCH |
| `flyway_schema_history` | V6 | **V6** | EXACT MATCH |

**Result:** **PASS** — Full canonical database recovered in **2.02 seconds** with zero data loss, without modifying `nothisetu_canonical`, `nothisetu`, or `campus-retail-db`.
