# NothiSetu — Frontend

নথিসেতুর Next.js frontend। বর্তমানে **Phase 1, পেজ 01 (Landing Page)** বাস্তবায়িত।

## চালানোর নিয়ম

```bash
npm install
npm run dev        # http://localhost:3000
```

## স্ক্রিপ্ট

| কমান্ড | কাজ |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Production server (`PORT` দিয়ে পোর্ট বদলানো যায়) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm run test:e2e` | Playwright E2E (`npx playwright install chromium` একবার লাগবে) |

## কাঠামো

```
src/
  app/                      App Router routes
    page.tsx                পেজ 01 — Landing Page
    services/[id]/          পেজ 05 placeholder (ছয়টি নির্দিষ্ট id)
    register/ login/ officer/login/
  components/
    layout/                 header, footer, skip link, placeholder
    landing/                Landing page-এর সেকশনগুলো
    ui/                     button, section, status chip, icons, brand mark
  lib/i18n/
    dictionary.ts           বাংলা ও English — সব label এখান থেকে
    language-provider.tsx   ভাষা নির্বাচন ও localStorage persistence
e2e/
  landing.spec.ts           পেজ 01-এর acceptance test
```

## নিয়ম

- **বাংলা ডিফল্ট ভাষা।** কোনো label, status বা error সরাসরি JSX-এ লেখা হয় না — সব `dictionary.ts` থেকে আসে।
- **Status শুধু রঙে নয়।** প্রতিটি অসংগতির শ্রেণি লেখাতেও দেখানো হয়।
- **ছয় ধরনের নথি:** জন্মনিবন্ধন, NID, SSC, HSC, পাসপোর্ট, বিবাহ নিবন্ধন। ড্রাইভিং লাইসেন্স scope-এর বাইরে।
- **ডেমো:** কোনো বাস্তব সরকারি database, SMS service বা কর্তৃপক্ষের সঙ্গে সংযোগ নেই; পেজে তা স্পষ্টভাবে লেখা আছে।

ডিজাইন টোকেন ও breakpoint নিয়ম `src/app/globals.css`-এ।
