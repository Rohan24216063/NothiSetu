# NothiSetu — Phase 5 Performance & Resource Test Report

Date: 2026-12-26 · Script: `scripts/phase5_bench_and_rag.py`

## 1. Hardware & Docker Baseline
- **Host:** Windows 11 Pro · AMD Ryzen 7 PRO 4750U (16 logical cores) · 15.33 GB RAM (1.08 GB free during test)
- **Active Docker Containers:**
  - `nothisetu-postgres` (`postgres:16-alpine`): `0.00% CPU`, `36.5 MiB`
  - `nothisetu-vector-db` (`pgvector/pgvector:pg16`): `0.00% CPU`, `44.48 MiB / 512 MiB`
  - `nothisetu-neo4j` (`neo4j:5.26-community`): `1.25% CPU`, `669.3 MiB / 768 MiB`

## 2. Controlled Local API Latency (5,000 Canonical Citizens / 11,985 Documents)
Internal deterministic application latency is reported separately from external Google Gemini inference latency:

| Endpoint / Workload | Sample (`n`) | Errors | p50 | p95 | p99 | Layer |
|---|---:|---:|---:|---:|---:|---|
| `GET /api/v1/public/health` | 15 | 0 | **44.4 ms** | 150.2 ms | 150.2 ms | Spring Boot + PostgreSQL |
| `GET /api/v1/me/documents` (`cz-0001`) | 15 | 0 | **25.0 ms** | 707.5 ms* | 707.5 ms* | Spring Boot + PostgreSQL |
| `GET /api/v1/me/family` (`cz-0001`) | 15 | 0 | **23.9 ms** | 69.4 ms | 69.4 ms | Spring Boot + PostgreSQL |
| `GET /api/v1/admin/dashboard` (5k/11.9k agg) | 15 | 0 | **52.9 ms** | 699.3 ms* | 699.3 ms* | Spring Boot + PostgreSQL |
| `GET /api/v1/admin/mcp/status` | 15 | 0 | **11.5 ms** | 26.2 ms | 26.2 ms | Spring Boot + PostgreSQL |
| `POST /internal/compare` (FastAPI) | 15 | 0 | **5.3 ms** | 27.4 ms | 27.4 ms | FastAPI Deterministic |
| `POST /api/v1/me/assistant/ask` (Live Gemini) | 1 | 0 | **1,431.9 ms** | 1,431.9 ms | 1,431.9 ms | Spring Boot → FastAPI → `gemini-3.1-flash-lite` |

*\*First-request cold JVM/Hikari JIT warmup accounts for the p95/p99 spike; warm median (p50) is 11.5–52.9 ms with 0% error rate.*

## 3. Scalability Disclaimer
These figures reflect controlled single-host local benchmarks on a developer laptop with 1.08 GB free RAM. Production throughput targets require dedicated staging hardware and agreed SLA baselines.
