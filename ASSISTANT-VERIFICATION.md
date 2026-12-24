# Setu assistant verification

Implementation was made directly on the box. No Cursor/CloudAgent was used.

## Build and boundaries
- npm run build passed, including TypeScript.
- /dashboard and /dashboard/assistant return HTTP 200 on the local production preview at port 3146.
- Fresh-browser assistant and existing auth/dashboard Playwright suites passed.
- Browser exceptions: 0; console errors: 0.
- No real AI endpoint, file upload, microphone capture, government service or submission is connected.
- Agent approval only changes local fictional draft state. All source confidence, fees and timelines are labelled illustrative.
- Single getAssistantReply() adapter in lib/assistant.ts is the future FastAPI/LangGraph boundary.

## Verified checks
- Guard redirects unauthenticated assistant visit; no logged-out floating button
- Floating mascot + first-use bubble, language sync, animated navigation; no FAB on assistant route
- Suggested question → thinking → typewriter reply, safe markdown, comparison table + correction cards, evidence panel and sample confidence
- Answer feedback and regenerate
- Demo file chip; Agent mode requires explicit approval; local-only completion, no submission
- Agent cancellation does not proceed
- New chat, seeded history date groups, rename, search and local persistence (including approval result)
- Delete with explicit confirmation
- Illustrative cost/time card and interactive checklist card
- Stop generating cancels pending work
- Bilingual interface, streamed replies and rich cards
- 390px sidebar and evidence drawers, pinned composer + disclaimer, only chat scrolls, no horizontal overflow
- Shift+Enter newline, Enter send and sensible fallback
- Hint dismissal remembered; dashboard sidebar routes to standalone assistant

## Captures (local production build)
- shot-fab.png
- shot-assistant-empty.png
- shot-assistant-chat.png (cards + evidence)
- shot-assistant-mobile.png
- assistant.webm

## Release status
Ready locally; production publication and live route verification remain pending. The local preview runs on port 3146.
