# NothiSetu `v1.0.0` — Final Route Verification Matrix (Live Stack)

Source Evidence: `screenshots/final-uat/route-results.json` (Playwright live run against `http://localhost:3000`, `2026-12-26`)

| Portal | Route | HTTP | Page Errors | 5xx | Overflow (360/768/1280) | Status |
|---|---|---:|---:|---:|---|---|
| Public | `/` | 200 | 0 | 0 | No / No / No | **PASS** |
| Public | `/services/birth-registration` | 200 | 0 | 0 | — / — / No | **PASS** |
| Public | `/services/nid` | 200 | 0 | 0 | — / — / No | **PASS** |
| Public | `/services/ssc` | 200 | 0 | 0 | — / — / No | **PASS** |
| Public | `/services/hsc` | 200 | 0 | 0 | — / — / No | **PASS** |
| Public | `/services/passport` | 200 | 0 | 0 | — / — / No | **PASS** |
| Public | `/services/marriage` | 200 | 0 | 0 | — / — / No | **PASS** |
| Public (Out of Scope) | `/services/driving-licence` | 404 | 0 | 0 | — | **PASS** |
| Auth | `/login` | 200 | 0 | 0 | No / No / No | **PASS** |
| Auth | `/login/identify`, `/login/verify-phone`, `/login/otp` | 200 | 0 | 0 | — / — / No | **PASS** |
| Auth | `/register`, `/register/phone`, `/register/otp` | 200 | 0 | 0 | — / — / No | **PASS** |
| Auth | `/recover`, `/consent` | 200 | 0 | 0 | — / — / No | **PASS** |
| Citizen | `/dashboard` | 200 | 0 | 0 | No / No / No | **PASS** |
| Citizen | `/dashboard/documents` | 200 | 0 | 0 | No / No / No | **PASS** |
| Citizen | `/dashboard/family` | 200 | 0 | 0 | No / No / No | **PASS** |
| Citizen | `/dashboard/assistant` (Setu Ask + Setu Action) | 200 | 0 | 0 | No / No / No | **PASS** |
| Citizen | `/dashboard/profile`, `/verification`, `/services`, `/applications`, `/applications/new`, `/notifications`, `/settings` | 200 | 0 | 0 | — / — / No | **PASS** |
| Officer | `/officer` | 200 | 0 | 0 | No / No / No | **PASS** |
| Officer | `/officer/login`, `/officer/cases`, `/officer/history`, `/officer/analytics` | 200 | 0 | 0 | — / — / No | **PASS** |
| Admin | `/admin`, `/admin/mcp` | 200 | 0 | 0 | No / No / No | **PASS** |
| Admin | `/admin/login`, `/users`, `/roles`, `/documents`, `/family`, `/knowledge`, `/ai`, `/audit`, `/analytics`, `/governance`, `/settings` | 200 | 0 | 0 | — / — / No | **PASS** |

**Total Verified Live Routes:** **46 / 46 PASS** (`100%`, `0` page errors, `0` HTTP 5xx, `0` horizontal overflow).
