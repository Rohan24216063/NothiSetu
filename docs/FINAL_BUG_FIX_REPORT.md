# NothiSetu `v1.0.0` — Final Bug Fix & Defect Tracking Report

Date: 2026-12-26

## 1. Defects Identified & Fixed During Final Acceptance & Pre-Deployment Hardening
| ID | Severity | Component | Defect | Fix Applied | Retest Result |
|---|---|---|---|---|---|
| BUG-01 | High | `AiIntegrationController.java` | Default `RestClient.create()` sent HTTP/2 `h2c` upgrade headers causing 503 with Uvicorn on Windows | Switched to `SimpleClientHttpRequestFactory` (HTTP/1.1 + 60s read timeout) | **PASS** (`live-setu-ask` 3.3s + `final-uat` 4/4) |
| BUG-02 | High | `SessionCookieSecurityFilter.java` | Overriding only `getHeader()` caused Spring `@RequestHeader` (which reads `getHeaders()`) to miss cookie-injected principal | Implemented `getHeaders()` and `getHeaderNames()` in `HttpServletRequestWrapper` | **PASS** (`NothiSetuSecurityHardeningTest` 12/12 PG) |
| BUG-03 | Medium | `services/ai/ocr.py` | Image-only scanned PDFs returned empty text without Poppler on Windows | Integrated pure-Python `pypdfium2` page rendering into Tesseract `ben+eng` (`authoritativeOverwrite: false`) | **PASS** (`test_scanned_pdf_live_ocr_with_pypdfium2_and_tesseract`) |
| BUG-04 | Low | `frontend/e2e/final-uat.spec.ts` | Consecutive Setu Ask submissions raced React's disabled submit button state | Added `await expect(submit).toBeEnabled()` synchronization | **PASS** (`4/4` UAT passed) |

## 2. Open Non-Blocking Observations
- **OBS-01 (Low / Cosmetic):** Citizen portal pages emit 2 non-fatal console messages from nested `<Link>` brand markup in `PortalShell` (`0` page errors, `0` 5xx, zero functional impact). Scheduled for post-`v1.0.0` cleanup without altering approved UI layout.
