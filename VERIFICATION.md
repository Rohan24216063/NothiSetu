# Verification report

## Story
A visitor explores a bilingual civic-AI home page, reviews sample document UI, selects chat scenarios, opens FAQs, and follows CTAs into a transparent sample-profile demo. There are no backend requests, external data stores, real identity inputs or submission endpoints in scope.

## Evidence
- `npm run build`: passed, static home route and TypeScript checks completed successfully.
- `npm install`: audit reported zero vulnerabilities.
- Production server: Next.js reports `Ready`, serving HTTP 200 on port 3000.
- Isolated headless Chromium: page tested at 1440px and 390px; no browser page errors or console errors.
- All five demo document cards render; card selection updates state.
- All four AI scenario tabs update content and selected state.
- Six FAQ entries render; accordion expands/collapses.
- Main CTA opens a clearly labeled demo; two-step sample profile flow and Escape dismissal work.
- Language toggle changes content and document language between Bangla and English.
- Mobile menu opens and closes after selecting a destination.
- No horizontal document overflow in Bangla or English at 320, 375, 390, 600, 768, 1024 and 1440px.
- Full-page screenshots captured after scrolling to reveal each animated section.

## Intended limitations (not defects)
The home page is a frontend prototype. Authentication, OTP, document uploads, OCR, real AI answers, persistence, encryption, audit logging and government services are not implemented. Displayed protection features are explicitly described as design goals. People and documents are fictional. Costs and timelines are marked sample. CTA buttons do not pretend to authenticate anyone or submit an official application. Nothing has been publicly deployed.

Repeat with `npm run test:ui` while the production server is running. Structured output: `verification-report.json`.
