# Setu opening sequence

Implemented directly on the box; no cloud coding agent.

- SSR-rendered dark overlay prevents hero content flashing before hydration.
- Wake-up eyes + antenna, actual cutout-arm wave and bilingual greeting.
- Five document cards fly in and converge on the chest, with green mark/glow and wordmark.
- Measured hero destination, numerical FLIP-style movement, a closing clip matching the waist-level app window, then staggered content reveal.
- Sequence: 2.8 s intro + 0.85 s handoff. Image/font readiness is bounded to 700 ms on cold loads.
- Mockup typing and tab timers start only after the handoff.
- Skip / Escape, inert background, focus trapping, stable scrollbar gutter, reduced-motion bypass.
- localStorage: `nothisetu:intro:seen:v1`; logo or `?intro=1` replays. Language is remembered separately.
- Main implementation: `components/Intro.tsx`, integration in `app/page.tsx`, timer gating in `components/Atlas.tsx`, styles in `app/globals.css`.
- Cutout layers derive from the existing mascot in `public/mascot/`; no external generated image needed.

Verification: `npm run build`; `TEST_URL=https://nothisetu-home.vercel.app node scripts/intro-verify.mjs`.
Artifacts: `intro.webm`, `intro-shot.png`, mobile/ending screenshots, `intro-verification.json`.

Additional live checks passed at 320px and 768px: no horizontal overflow; logo replay preserves the English greeting. Desktop (1440px), mobile (390px), reduced-motion, Skip/Escape, once-only storage, replay query, FAQ, and demo modal were tested in a clean headless test browser. Existing user browser sessions were not accessed.
