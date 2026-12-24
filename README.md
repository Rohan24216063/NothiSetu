# নথিসেতু · NothiSetu

Bilingual civic-AI prototype with an Atlas-inspired home page, animated সেতু mascot, demo registration/login and citizen workspace. Built directly on the box, without Cursor/CloudAgent.

Live home: https://nothisetu-home.vercel.app

## Run

```sh
npm ci
npm run dev
# Production
npm run build
npm start
```

Node.js 20.9+; Next.js App Router, React, TypeScript, Tailwind CSS 4, Framer Motion and Lucide icons. Hind Siliguri and Manrope are self-hosted by next/font.

## Routes

- `/` — home page, intro once per browser (`/?intro=1` to replay), login and registration CTAs.
- `/register` — four animated steps: identity type/number → mobile → demo OTP → password + confirmation.
- `/login` — identity type, ID and password; demo credentials and fill button; optional 30-day local session.
- `/dashboard` — guarded overview with document stats, fictional mismatch alert, correction-advisor and timeline widgets.
- `/dashboard/documents` — document library, filters/search/grid/list, field-level comparison matrix, detail drawer and simulated upload/OCR.
- `/dashboard/assistant` — scripted bilingual Ask & Agent chat.
- `/dashboard/family` — pan/zoom fictional family tree, possible-discrepancy detail panel and consent-gated demo member form.

## Demo account

Select **NID**. Number: `1234567890`; password: `Demo@1234`.

Use **fictional identifiers and mobile numbers** to register. Both Bangla and English digits are accepted. NID allows 10/17 digits; birth registration requires 17; Bangladesh mobile requires 11 digits beginning `01`. Six-digit OTP is shown on screen, expires in five minutes and can be resent after 30 seconds. No SMS is sent. Registration redirects to prefilled login.

## Important limitations

**This is not production authentication or an identity-verification service.** No real personal data should be entered. All dashboard records, application statuses, fees and timelines are fictional. It is independent, not government-endorsed.

Demo accounts are stored in the browser's `localStorage` under a versioned key. A random salt plus Web Crypto SHA-256 is used rather than storing plain-text passwords. This is **not** a production password KDF. Session state is also local and editable; the dashboard client guard is not a security boundary. Never use this approach to protect real documents or accounts. A session expires after two hours, or 30 days with “remember me”. Accounts disappear if site data is cleared and are not shared across browsers/devices. The server receives no signup/login API requests; there is no backend database, real SMS/OTP, OCR, live AI, real file upload or government API.

Production would require a server-side authentication service, secure HTTP-only sessions, server-enforced access control, a password KDF, rate limits, SMS provider, audited consent, document encryption and security review.

## End-to-end checks

Start the production server, then:

```sh
TEST_URL=http://127.0.0.1:3000 npm run test:ui
```

Requires Playwright Chromium (`npx playwright install chromium`). The script uses a fresh isolated browser, registers using Bangla digits and the demo OTP, validates error states, inspects hashed local storage, signs in/out, tests the demo account, nav, chat, bilingual behavior, mobile layout and home intro/CTAs. It writes `auth-verification.json`, screenshots and `flow.webm`.

Screenshots: `shot-register.png` (OTP), `shot-login.png`, `shot-dashboard.png`, `shot-dashboard-mobile.png`. Additional registered-user and mobile registration screenshots are included.

## Source

- `lib/demo-auth.ts`: digit normalization, validation, salted demo hashing, versioned account/session storage.
- `components/DemoUI.tsx`: brand, language preference, mascot, common auth shell and fields.
- `app/register/page.tsx`, `app/login/page.tsx`, `app/dashboard/page.tsx`.
- `app/demo.css`: scoped auth/dashboard styles, responsive behavior, contrast adjustments.
- Original home/intro: `app/page.tsx`, `components/Atlas.tsx`, `components/Intro.tsx` and `app/globals.css`.


## Setu assistant workspace

`/dashboard/assistant` adds a ChatGPT-style, bilingual, responsive assistant demo, accessed from the dashboard sidebar or the glowing mascot launcher. History is scoped to the current demo identity in versioned localStorage, with seeded samples, search, rename and confirmed deletion. All content is fictional.

- Ask mode: keyword-matched scripted responses with safe Markdown, comparison tables, correction steps, illustrative cost/time and preparation checklists.
- Agent mode: a fictional draft with explicit approve/cancel controls. Even after approval, only local demo state changes; nothing is submitted or sent.
- Thinking/typewriter animation, stop, regenerate, copy and local feedback.
- Evidence panel with illustrative source fields and confidence scores; these are not real verification or government evidence.
- Attachment button adds a synthetic file chip only; no file is read/uploaded. Voice button shows a demo notice, without requesting microphone access.
- Desktop history/evidence panels; mobile slide-over drawers; chat-only main scrolling with pinned composer and disclaimer.

`lib/assistant.ts` exposes the single `getAssistantReply()` transport adapter and typed reply contract. Replace this adapter with a server-side FastAPI/LangGraph request later; do not put API secrets into client code. Add real server authentication, authorization and data controls before using actual personal data.

Assistant tests: `TEST_URL=http://127.0.0.1:3000 node scripts/assistant-verify.mjs`. Captures: `shot-fab.png`, `shot-assistant-empty.png`, `shot-assistant-chat.png`, `shot-assistant-mobile.png`, `assistant.webm`; structured test report: `assistant-verification.json`.


## Citizen workspace — four sections

Desktop navigation and mobile bottom navigation contain exactly Dashboard, My documents, AI assistant and Family tree. Profile/logout and language controls remain. Setu’s floating launcher clears the mobile nav; assistant history also includes all four destinations.

Document uploads are **simulations**: only a filename is shown, file content is never read or sent, and fictional extracted fields are generated. Missing driving-licence cards can be replaced by a demo scan. Cross-document comparisons and family checks are illustrative, never official verification or proof of a relationship. Family forms require fictional data and explicit demo consent (real use requires the member’s/guardian’s consent).

Documents and added members persist per demo identity under `nothisetu:citizen:documents:v1:<type>:<id>` and `nothisetu:citizen:family:v1:<type>:<id>` in localStorage. Clearing browser data resets these samples. No backend or third-party upload is involved. “Ask AI assistant” opens a prefilled composer; it does not send automatically.

```sh
TEST_URL=http://127.0.0.1:3000 node scripts/citizen-verify.mjs
```

Evidence: `citizen-verification.json`, `shot-nav.png`, `shot-documents.png`, `shot-documents-drawer.png`, `shot-family.png`, `shot-family-mobile.png`, `citizen.webm`. This change is built/tested locally only; deployment is left to the owner/parent.

New implementation: `components/CitizenShell.tsx`, `components/CitizenUI.tsx`, `components/OverviewWidgets.tsx`, `lib/citizen-data.ts`, `app/dashboard/citizen.css`, and the document/family route pages.
