# Demo auth / dashboard verification

Story: homepage CTA → four-step browser-only registration → demo OTP → salted SHA-256 local account → password login → guarded fictional dashboard → logout.

Build: `npm run build` passed (Next.js 16.4.5, TypeScript passed). No backend or external SMS/database dependencies.

## Verified in a fresh Playwright browser
- Dashboard redirects unauthenticated users
- Birth registration, Bangla digits normalization, mobile validation, wrong OTP, password mismatch, SHA-256 salted storage, prefilled login
- Registered user login, masked ID, session survives reload, logout
- Demo account, all 8 nav items, notifications, document modal, scripted chat, free typing focus, bilingual dashboard
- 390px responsive dashboard, no horizontal overflow, collapsible mobile navigation
- Full NID 10-digit registration and login on mobile
- Homepage intro intact and start CTA wired
- Navbar login wired

Browser page errors: 0

## Captures
- `shot-register.png`: desktop OTP step
- `shot-login.png`: desktop login
- `shot-dashboard.png`: demo-account desktop overview (full page)
- `shot-dashboard-mobile.png`: 390px overview (full page)
- `shot-register-mobile-otp.png`: mobile OTP
- `shot-dashboard-registered.png`: registered citizen with masked identity
- `flow.webm`: isolated browser end-to-end flow

## Boundaries / limitations
- All auth state is browser localStorage; there is no API boundary. Session guard is a demo, not access-control security.
- Passwords use Web Crypto SHA-256 with random salts, not a production password KDF.
- OTP appears on screen, expires after five minutes, resend countdown 30 seconds, five attempts per code. No SMS or identity verification.
- Real login backend, OCR, uploads, AI inference, government applications and family profiles are not connected.
- All costs, statuses and sample records are fictional and visibly labelled.

Source is under `/workspace/nothisetu-home`; implementation made directly on the box.

## Production verification
- Production deployment READY: `dpl_5LYj2sqHgJzNTLTXRkAjk24Q9T16`.
- https://nothisetu-home.vercel.app — `/`, `/register`, `/login`, `/dashboard` each returned HTTP 200.
- The complete Playwright flow was repeated successfully against the public production domain; no browser page errors. Captures now show the production site.
- Vercel error log query over the retained last five minutes returned 0 records. (The initial one-hour query exceeded Hobby retention.)
- No real backend/SMS/AI or government connection was added.

## Fixed-left auth layout follow-up
- Desktop (1024px+): full viewport shell, stationary left info/mascot panel, independently scrollable right form column. Header/footer stay visible. Mobile/tablet preserve natural document scrolling.
- Production Playwright at 1440×720: registration form scrolled 327px, login form 326px; left-panel and heading bounding boxes stayed exactly unchanged, window.scrollY stayed 0.
- 390px, 768px and 1023px: both routes retain natural page scrolling and no horizontal overflow. Taller desktop checked at 1440×1050.
- Complete existing registration/login/dashboard regression passed. Build passed. Public /login and /register returned 200. No browser page errors.
- Screenshots refreshed from production: shot-register.png, shot-login.png, shot-register-scrolled.png. Detailed evidence: auth-scroll-verification.json.
