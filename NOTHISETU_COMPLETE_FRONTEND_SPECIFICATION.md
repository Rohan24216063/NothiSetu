# NothiSetu — পূর্ণাঙ্গ Frontend Page-by-Page Specification

সংস্করণ 1.0 | ২৫ ডিসেম্বর ২০২৬ | বাংলা | Target specification

## ১. অপরিবর্তনীয় প্রকল্প নিয়ম

- এটি ৫,০০০ synthetic নাগরিকের demo; বাস্তব সরকারি সেবা বা সরকারি অনুমোদন নয়। সব portal-এ demo label থাকবে। প্রত্যেক নাগরিকের unique BRN, জন্মনিবন্ধন ও স্থায়ী citizen_id থাকবে। NID, SSC, HSC, passport, marriage record ঐচ্ছিক; driving licence scope-এর বাইরে। BRN পরিচয়-সূত্র, সব field-এর সত্যতার নিশ্চয়তা নয়।
- Next.js/React/TypeScript/Tailwind frontend; Java Spring Boot authoritative API; PostgreSQL persistence; Python/FastAPI comparison service। Neo4j, OCR, RAG, MCP পরিকল্পিত; live integration দাবি করা যাবে না।
- নাগরিক নিজের নথি read-only দেখবেন। সংশোধন কেবল submitted case-এর অনুমোদিত officer decision দিয়ে; admin/AI সরাসরি নথি বদলাবে না।
- পরিবার: নিজে, বাবা, মা, ভাই-বোন, স্বামী/স্ত্রী, সন্তান। parent reference, common parent, marriage reference ও reverse parent reference ব্যবহার; নাম দিয়ে সম্পর্ক অনুমান নয়। সম্পর্ক মানেই private document access নয়।
- NID থাকলে নিজ NID-এর active mobile; BRN-only হলে বাবা/মায়ের NID-এর active mobile; নির্বাচিত verified_mobile অপরিবর্তিতভাবে account-এ সংরক্ষণ। এক নাগরিক এক account। shared phone বৈধ।
- Login: mobile/NID/BRN + password; ambiguous match হলে অতিরিক্ত NID/BRN; প্রথম 01 ও শেষ দুই অঙ্ক দেখিয়ে মাঝের সাত অঙ্ক যাচাই; OTP; প্রয়োজনীয় consent। বাংলা ও ইংরেজি অঙ্ক normalize। OTP expiry, resend cooldown, attempts, purpose binding, single-use server-side।
- AI Ask শুধু অনুমোদিত তথ্য ও reviewed sources; Action কেবল persistent draft তৈরি করে; preview ও explicit confirmation ছাড়া submission নয়। AI fraud verdict বা চূড়ান্ত সত্য ঘোষণা করবে না।
- Case lifecycle: DRAFT → SUBMITTED → UNDER_REVIEW → EVIDENCE_REQUESTED → UNDER_REVIEW → APPROVED/REJECTED; referral-এ assignment বদল ও history, একই case ID। stale version হলে conflict; approval transaction-এ revision, decision, audit, notification।

## ২. সকল পেজের অভিন্ন UI ও implementation contract

Public header: logo, সেবা, পরিচিতি, ভাষা, login/register; footer: privacy, help, demo notice। Citizen sidebar: dashboard, profile, documents, family, verification, services, Setu, applications, notifications, settings। Officer sidebar: dashboard, assigned cases, history, analytics। Admin sidebar: users, roles, documents, family, AI, knowledge, MCP, governance, audit, analytics, settings। Mobile-এ drawer; active link, breadcrumb, page title, contextual primary action; logout session invalidate করবে। বাংলা default; সব label/error/status bilingual dictionary থেকে।

360/768/1280px-এ horizontal page overflow নয়; table mobile card বা নিজস্ব scroll region; graph নিজস্ব viewport। Form label, required marker, inline error, keyboard focus, dialog focus trap, Escape, accessible name, status announcement; রং ছাড়াও status text। Loading skeleton, empty state-এ প্রাসঙ্গিক action, network error-এ retry, 401-এ login, 403-এ access denied, 404-এ not found, 409-এ refresh/review, 422-এ field error। Submit pending-এ duplicate click বন্ধ; success কেবল server confirmation-এ। URL/query filter-এ sensitive data নয়; logs-এ password/OTP/raw identifier নয়।

নিচের API নামগুলো প্রস্তাবিত contract (prefix `/api/v1`); বাস্তব controller যাচাই করে mapping করতে হবে। DB নামগুলো logical entity, physical schema যাচাই করতে হবে। `বিদ্যমান route` মানে শেয়ার করা build log-এ route দেখা গেছে, প্রতিটি feature implemented প্রমাণ নয়। `section` মানে নতুন route বাধ্যতামূলক নয়। `প্রস্তাবিত` মানে route/feature যাচাই বা বাস্তবায়ন বাকি। সব পেজে উপরের common states, security ও responsive rules প্রযোজ্য।

## ৩. পেজভিত্তিক নির্দেশনা


## সাধারণ দর্শনার্থী

### পেজ 01 — Landing Page

- **অবস্থান:** `/` — বিদ্যমান route।
- **প্রবেশাধিকার:** Public; কোনো private API নয়।
- **পেজের ভেতরে (উপর থেকে নিচে):** Hero: নথির অমিল থেকে সমাধান, demo notice, register/login CTA; ছয় নথির card, identity→comparison→case flow, নাগরিক/কর্মকর্তা পরিচিতি, FAQ preview।
- **বাটন, interaction ও navigation:** Register→/register; login→/login; service card→সেবার বিস্তারিত; কোনো ব্যক্তিগত তথ্য নয়।
- **Data/API contract:** Public content। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** CTA সঠিক route; unauthenticated অবস্থায় private data নেই। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 02 — প্রজেক্ট পরিচিতি

- **অবস্থান:** `/#about` — section।
- **প্রবেশাধিকার:** Public; কোনো private API নয়।
- **পেজের ভেতরে (উপর থেকে নিচে):** সমস্যা, লক্ষ্য, synthetic dataset, scope, human decision, সীমাবদ্ধতা।
- **বাটন, interaction ও navigation:** কীভাবে কাজ করে section-এ যাওয়া।
- **Data/API contract:** Public content। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** বাস্তব সরকারি সেবা দাবি নেই। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 03 — নথিসেতু কীভাবে কাজ করে

- **অবস্থান:** `/#how-it-works` — section।
- **প্রবেশাধিকার:** Public; কোনো private API নয়।
- **পেজের ভেতরে (উপর থেকে নিচে):** Identity linking, family references, comparison, Setu draft, officer review, revision timeline; নমুনা অমিল।
- **বাটন, interaction ও navigation:** উদাহরণ expand; register CTA।
- **Data/API contract:** Public content। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** AI decision নয় স্পষ্ট। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 04 — সেবাসমূহ

- **অবস্থান:** `/#services` — section।
- **প্রবেশাধিকার:** Public; কোনো private API নয়।
- **পেজের ভেতরে (উপর থেকে নিচে):** জন্মনিবন্ধন,NID,SSC,HSC,passport,marriage card; উদ্দেশ্য ও demo status।
- **বাটন, interaction ও navigation:** Category select; detail open।
- **Data/API contract:** GET /public/services। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** ছয় ধরনের নথি; driving licence নেই। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 05 — সেবার বিস্তারিত

- **অবস্থান:** `/services/[id]` — প্রস্তাবিত।
- **প্রবেশাধিকার:** Public; কোনো private API নয়।
- **পেজের ভেতরে (উপর থেকে নিচে):** সেবার উদ্দেশ্য, প্রযোজ্য নথি, reviewed guidance, প্রমাণ, সম্ভাব্য dependency, source ও updated date।
- **বাটন, interaction ও navigation:** Login করে নিজের নথি যাচাই; source না থাকলে অজানা দেখাও।
- **Data/API contract:** GET /public/services/{id}। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** অজানা ID 404; সরকারি নিয়ম বানানো নয়। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 06 — সচরাচর জিজ্ঞাসা

- **অবস্থান:** `/#faq` — section।
- **প্রবেশাধিকার:** Public; কোনো private API নয়।
- **পেজের ভেতরে (উপর থেকে নিচে):** BRN/NID, shared mobile, OTP, family privacy, correction, demo বিষয়ে accordion।
- **বাটন, interaction ও navigation:** Search/expand; help link।
- **Data/API contract:** Public content। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Keyboard accordion; sensitive data নেই। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 07 — গোপনীয়তা ও নিরাপত্তা

- **অবস্থান:** `/#privacy` — section।
- **প্রবেশাধিকার:** Public; কোনো private API নয়।
- **পেজের ভেতরে (উপর থেকে নিচে):** কোন তথ্য কেন ব্যবহার, role access, consent, audit, demo limitation।
- **বাটন, interaction ও navigation:** Consent policy পড়া; login-এর পরে settings।
- **Data/API contract:** Public policy। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Consent না দিয়েও public page দেখা যায়। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 08 — সাহায্য ও যোগাযোগ

- **অবস্থান:** `/#help` — section।
- **প্রবেশাধিকার:** Public; কোনো private API নয়।
- **পেজের ভেতরে (উপর থেকে নিচে):** Registration, OTP, recovery, case status troubleshooting; demo support সীমা।
- **বাটন, interaction ও navigation:** Recovery/login/FAQ link; অযাচাইকৃত hotline নয়।
- **Data/API contract:** Public content। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** সব link কার্যকর। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।


## নাগরিক

### পেজ 01 — Registration

- **অবস্থান:** `/register` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **পেজের ভেতরে (উপর থেকে নিচে):** NID/BRN selector, identifier, password, confirm, show/hide, demo notice।
- **বাটন, interaction ও navigation:** Normalize digits; required ও matching password; backend eligibility/duplicate check; eligible হলে phone step।
- **Data/API contract:** POST /auth/register/start; citizen, account। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** NID থাকলে BRN bypass নয়; duplicate block। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 02 — Mobile Number Selection & Verification

- **অবস্থান:** `/register/phone` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **পেজের ভেতরে (উপর থেকে নিচে):** NID হলে নিজের active নম্বরের masked choices; BRN-only হলে বাবা/মায়ের eligible নম্বরের masked choices; selected number input।
- **বাটন, interaction ও navigation:** নির্বাচিত নম্বর যাচাই; send OTP; back করলে password প্রকাশ নয়।
- **Data/API contract:** POST /auth/register/phone; phone_link, challenge। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** দ্বিতীয় নম্বর ও মায়ের নম্বর নির্বাচন; unrelated নম্বর reject। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 03 — Registration OTP

- **অবস্থান:** `/register/otp` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **পেজের ভেতরে (উপর থেকে নিচে):** Masked destination, OTP input, countdown, resend, mock inbox label।
- **বাটন, interaction ও navigation:** Verify; expired/wrong/reused reject; success-এ atomic account creation ও verified_mobile save; login।
- **Data/API contract:** POST /auth/register/verify, /auth/otp/resend; account, challenge। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** একই OTP পুনর্ব্যবহার নয়; exact selected mobile persist। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 04 — Login

- **অবস্থান:** `/login` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **পেজের ভেতরে (উপর থেকে নিচে):** Identifier type, mobile/NID/BRN input, password, show/hide, recovery link।
- **বাটন, interaction ও navigation:** Generic invalid credentials; unique match→phone verify; multiple match→identify।
- **Data/API contract:** POST /auth/login/start; account। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** ভুল password-এ account existence leak নয়। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 05 — Shared Mobile Account Identification

- **অবস্থান:** `/login/identify` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **পেজের ভেতরে (উপর থেকে নিচে):** NID/BRN input, generic instruction; অন্য account-এর নাম/নম্বর নয়।
- **বাটন, interaction ও navigation:** Challenge-bound identifier match; success→phone verify।
- **Data/API contract:** POST /auth/login/identify। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** একই mobile+password-এর সঠিক account; অন্য identifier reject। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 06 — Masked Mobile Verification

- **অবস্থান:** `/login/verify-phone` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **পেজের ভেতরে (উপর থেকে নিচে):** 01, সাত অঙ্কের input, শেষ দুই অঙ্ক; verified mobile hint।
- **বাটন, interaction ও navigation:** সাত অঙ্ক normalize ও compare; success→OTP; ভুল হলে generic error।
- **Data/API contract:** POST /auth/login/phone। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** ভুল middle seven reject; অন্য linked phone নয়। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 07 — Login OTP

- **অবস্থান:** `/login/otp` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **পেজের ভেতরে (উপর থেকে নিচে):** OTP, expiry, resend, masked phone, mock label।
- **বাটন, interaction ও navigation:** Verify purpose/account; session issue; consent প্রয়োজন হলে consent নতুবা dashboard।
- **Data/API contract:** POST /auth/login/verify, /auth/otp/resend। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** wrong/expiry/resend/reuse; refresh-এ challenge নিরাপদ। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 08 — Consent & Privacy

- **অবস্থান:** `/consent` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **পেজের ভেতরে (উপর থেকে নিচে):** Policy version, purpose, required/optional consent পৃথক, data scope, decline।
- **বাটন, interaction ও navigation:** Explicit accept record; decline হলে protected access বন্ধ; logout option।
- **Data/API contract:** POST /me/consents; consent। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Unchecked optional default; consent version persist। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 09 — Account Recovery

- **অবস্থান:** `/recover` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **পেজের ভেতরে (উপর থেকে নিচে):** Identifier, verified mobile challenge, OTP, new password ও confirm; step indicator।
- **বাটন, interaction ও navigation:** Generic response; OTP verify; password reset; পুরোনো session revoke; login।
- **Data/API contract:** POST /auth/recovery/start, /verify, /reset। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** অন্য account reset নয়; expired OTP reject। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 10 — Citizen Dashboard

- **অবস্থান:** `/dashboard` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **পেজের ভেতরে (উপর থেকে নিচে):** Greeting, masked identity, document/family/mismatch/case/unread counts, recent case timeline, priority mismatch, quick links।
- **বাটন, interaction ও navigation:** Card→filtered destination; refresh counts from server; no fake zero on error।
- **Data/API contract:** GET /me/dashboard; citizen, document, case, notification। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Counts source-এর সঙ্গে মেলে; অন্য নাগরিকের data নেই। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 11 — আমার প্রোফাইল

- **অবস্থান:** `/dashboard/profile` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **পেজের ভেতরে (উপর থেকে নিচে):** নাম, জন্মতারিখ, BRN/NID masked, verified mobile, source labels, account status, upgrade eligibility।
- **বাটন, interaction ও navigation:** Document detail open; correction draft; eligible হলে upgrade; raw identity edit নয়।
- **Data/API contract:** GET /me/profile। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** নথি না থাকলে absent; profile direct edit blocked। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 12 — আমার নথিসমূহ

- **অবস্থান:** `/dashboard/documents` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **পেজের ভেতরে (উপর থেকে নিচে):** Type filter, search, document cards: type, masked number, issuer, issue date, version, mismatch status; absent type।
- **বাটন, interaction ও navigation:** Card open; filter reset; no arbitrary upload/link।
- **Data/API contract:** GET /me/documents; document। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** NID without SSC/HSC valid; ownership enforced। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 13 — নথির বিস্তারিত ও সংস্করণের ইতিহাস

- **অবস্থান:** `/dashboard/documents/[id]` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **পেজের ভেতরে (উপর থেকে নিচে):** Raw fields, source, issuer, version, issue date, related mismatch, previous/current value timeline, decision reference।
- **বাটন, interaction ও navigation:** Version select; compare; correction draft; read-only।
- **Data/API contract:** GET /me/documents/{id}, /versions। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** অন্য ID 403/404; old version immutable। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 14 — আমার পরিবার

- **অবস্থান:** `/dashboard/family` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **পেজের ভেতরে (উপর থেকে নিচে):** Self-centered graph ও list, counts, relationship label, masked ID, evidence status, unresolved panel, zoom/pan/reset।
- **বাটন, interaction ও navigation:** Graph/list switch; member detail; review request; deduplicate; no extended relatives।
- **Data/API contract:** GET /me/family; relationship, document। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Common parent siblings, marriage spouse, reverse child; private docs denied। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 15 — পারিবারিক সম্পর্কের বিস্তারিত

- **অবস্থান:** `/dashboard/family (drawer)` — section।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **পেজের ভেতরে (উপর থেকে নিচে):** Member name, relationship, masked identity, source reference, verified/unresolved state; private fields hidden।
- **বাটন, interaction ও navigation:** Review request with evidence; close; no direct add/delete।
- **Data/API contract:** GET /me/family/{id}, POST /me/family/reviews। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Relationship alone grants no document access। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 16 — নথি যাচাই

- **অবস্থান:** `/dashboard/verification` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **পেজের ভেতরে (উপর থেকে নিচে):** Summary, document pair/field filters, raw value preview, consistent/spelling/critical/unresolved status, last comparison।
- **বাটন, interaction ও navigation:** Run authorized comparison; open mismatch; retry service failure।
- **Data/API contract:** GET /me/mismatches, POST /me/comparisons। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Raw values preserved; missing field not fabricated। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 17 — অসংগতির বিস্তারিত বিশ্লেষণ

- **অবস্থান:** `/dashboard/verification/[id]` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **পেজের ভেতরে (উপর থেকে নিচে):** Two source documents, exact raw values, normalized comparison, field, category, evidence references, limitations।
- **বাটন, interaction ও navigation:** Open own source; ask Setu; create draft with selected target proposal।
- **Data/API contract:** GET /me/mismatches/{id}। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Spelling vs critical distinction; AI verdict নয়। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 18 — সমস্যা সমাধানের নির্দেশনা

- **অবস্থান:** `/dashboard/verification/[id] (section)` — section।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **পেজের ভেতরে (উপর থেকে নিচে):** Possible correction paths, dependencies, missing evidence, reviewed source/date, uncertainty।
- **বাটন, interaction ও navigation:** Select proposed target; open service; create draft; no automatic cascade।
- **Data/API contract:** GET /me/mismatches/{id}/guidance। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Source absent হলে guidance unverified; no invented rules। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 19 — সেবাসমূহ

- **অবস্থান:** `/dashboard/services` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **পেজের ভেতরে (উপর থেকে নিচে):** Six service cards, search/filter, linked document availability, demo status।
- **বাটন, interaction ও navigation:** Open service detail; clear filters।
- **Data/API contract:** GET /services। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Missing document service still visible; no fake eligibility। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 20 — সেবার বিস্তারিত

- **অবস্থান:** `/dashboard/services/[id]` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **পেজের ভেতরে (উপর থেকে নিচে):** Purpose, linked records, evidence checklist, reviewed guidance, limitations, relevant mismatches।
- **বাটন, interaction ও navigation:** Choose own document; start draft; ask Setu।
- **Data/API contract:** GET /services/{id}। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Unknown ID 404; no external submission claim। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 21 — Setu AI Assistant

- **অবস্থান:** `/dashboard/assistant` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **পেজের ভেতরে (উপর থেকে নিচে):** Ask/Action tabs, chat, source cards, raw comparison, suggested questions, draft preview, disclaimer।
- **বাটন, interaction ও navigation:** Ask scoped question; Action creates persistent draft only; explicit confirmation in application; open actual case ID।
- **Data/API contract:** POST /me/assistant/ask, /drafts। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Cross-user prompt denied; no fabricated source; draft appears in applications। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 22 — নতুন আবেদন

- **অবস্থান:** `/dashboard/applications/new` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **পেজের ভেতরে (উপর থেকে নিচে):** Service, target document, field, current raw value, proposed value, reason, mismatch reference, evidence attachment, preview।
- **বাটন, interaction ও navigation:** Save draft; validate ownership/required fields; confirm submit; retain same case ID।
- **Data/API contract:** POST /me/cases, PATCH /me/cases/{id}, POST /submit। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** No duplicate submit; draft not officer-visible। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 23 — আমার আবেদনসমূহ

- **অবস্থান:** `/dashboard/applications` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **পেজের ভেতরে (উপর থেকে নিচে):** Case ID, service, target, status, updated date, search/status filters, pagination, new button।
- **বাটন, interaction ও navigation:** Open case; resume draft; filter/reset; mobile wrap।
- **Data/API contract:** GET /me/cases। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Only own cases; 360/768 overflow নেই। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 24 — আবেদনের বিস্তারিত ও Timeline

- **অবস্থান:** `/dashboard/applications/[id]` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **পেজের ভেতরে (উপর থেকে নিচে):** Case ID, target field, raw/proposed values, status, evidence, officer request, decision reason, revision link, chronological timeline।
- **বাটন, interaction ও navigation:** Resume draft/submit; reply when requested; view revision; no submitted data overwrite।
- **Data/API contract:** GET /me/cases/{id}। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Same ID throughout; unauthorized ID denied। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 25 — অতিরিক্ত প্রমাণ প্রদান

- **অবস্থান:** `/dashboard/applications/[id] (section)` — section।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **পেজের ভেতরে (উপর থেকে নিচে):** Officer request text/date, requested items, attachment selector, reply text, preview।
- **বাটন, interaction ও navigation:** Validate file type/size by server policy; upload scoped; submit reply; timeline update।
- **Data/API contract:** POST /me/cases/{id}/evidence-replies। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Only evidence-requested case; failure retains input। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 26 — Notifications

- **অবস্থান:** `/dashboard/notifications` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **পেজের ভেতরে (উপর থেকে নিচে):** Unread count, case events, timestamp, read state, filters।
- **বাটন, interaction ও navigation:** Mark read/all read; open authorized case।
- **Data/API contract:** GET /me/notifications, PATCH /me/notifications/{id}। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** No other user's notification; count updates। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 27 — BRN থেকে NID Upgrade

- **অবস্থান:** `/dashboard/profile (section)` — section।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **পেজের ভেতরে (উপর থেকে নিচে):** Current masked BRN, new NID input, eligibility, verified mobile challenge, history warning।
- **বাটন, interaction ও navigation:** Verify registry identity and required OTP; attach NID to same citizen/account; no new account।
- **Data/API contract:** POST /me/identity/upgrade/start, /verify। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Duplicate/mismatched NID reject; case history unchanged। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 28 — Account Settings

- **অবস্থান:** `/dashboard/settings` — বিদ্যমান route।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **পেজের ভেতরে (উপর থেকে নিচে):** Language, account security, masked mobile, consent link, logout।
- **বাটন, interaction ও navigation:** Save locale; password change with current credential/verification; logout।
- **Data/API contract:** PATCH /me/settings, POST /me/password, /auth/logout। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Session invalidation; no unverified mobile edit। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 29 — Consent Management

- **অবস্থান:** `/dashboard/settings (section)` — section।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **পেজের ভেতরে (উপর থেকে নিচে):** Purpose, version, granted/revoked date, optional scopes, consequences।
- **বাটন, interaction ও navigation:** Grant/revoke explicitly; refresh permissions; required consent withdrawal restricts access।
- **Data/API contract:** GET /me/consents, POST /me/consents। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Revocation enforced server-side। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 30 — সাহায্য ও অভিযোগ

- **অবস্থান:** `/dashboard/settings (help section)` — section।
- **প্রবেশাধিকার:** Authenticated citizen; নিজের citizen_id ও consent scope server যাচাই করবে। Authentication পেজে session-এর বদলে purpose-bound challenge।
- **পেজের ভেতরে (উপর থেকে নিচে):** FAQ, recovery guidance, case-specific help, relationship review link; demo support limit।
- **বাটন, interaction ও navigation:** Open relevant case or review; no invented external complaint channel।
- **Data/API contract:** GET /public/help। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** No personal data sent outside scope। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।


## সরকারি কর্মকর্তা

### পেজ 01 — Officer Login

- **অবস্থান:** `/officer/login` — বিদ্যমান route।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Staff identifier, password, show/hide, demo notice।
- **বাটন, interaction ও navigation:** Authenticate officer role; generic error; dashboard।
- **Data/API contract:** POST /staff/auth/login। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Citizen/admin role cannot enter officer portal। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 02 — Officer Dashboard

- **অবস্থান:** `/officer` — বিদ্যমান route।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Assigned counts, pending review, evidence waiting, completed, recent assigned cases।
- **বাটন, interaction ও navigation:** Card→filtered queue; refresh।
- **Data/API contract:** GET /officer/dashboard। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Counts only authorized assignments। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 03 — Assigned Applications

- **অবস্থান:** `/officer/cases` — বিদ্যমান route।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Case ID, service, status, assigned date, masked applicant, filter/search/pagination।
- **বাটন, interaction ও navigation:** Open assigned submitted case; no drafts।
- **Data/API contract:** GET /officer/cases। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Unassigned/draft invisible। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 04 — Application Details

- **অবস্থান:** `/officer/cases/[id]` — বিদ্যমান route।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Case header, target field, applicant summary, evidence, comparison, AI report, timeline, decision actions।
- **বাটন, interaction ও navigation:** Start review; request evidence; approve/reject/refer only valid state।
- **Data/API contract:** GET /officer/cases/{id}, POST /review। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Ownership/assignment checked; stale state conflict। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 05 — Applicant Identity Verification

- **অবস্থান:** `/officer/cases/[id] (section)` — section।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Case-linked citizen ID, masked BRN/NID, source references, verification state।
- **বাটন, interaction ও navigation:** Inspect necessary evidence; flag unresolved via case notes; no identity edit।
- **Data/API contract:** GET /officer/cases/{id}/identity। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** No unrelated citizen lookup। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 06 — Document Comparison

- **অবস্থান:** `/officer/cases/[id] (section)` — section।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Side-by-side raw values, source/version, field, normalized comparison, missing data।
- **বাটন, interaction ও navigation:** Select relevant target field; open permitted evidence।
- **Data/API contract:** GET /officer/cases/{id}/comparison। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Raw value unchanged; unrelated documents hidden। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 07 — AI Analysis Report

- **অবস্থান:** `/officer/cases/[id] (section)` — section।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Mismatch class, explanation, evidence links, model/rule version if available, limitations।
- **বাটন, interaction ও navigation:** Expand sources; retry authorized analysis; officer independently decides।
- **Data/API contract:** GET /officer/cases/{id}/analysis। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** AI failure does not fabricate result; mobile min-width safe। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 08 — Evidence Review

- **অবস্থান:** `/officer/cases/[id] (section)` — section।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Attachment metadata, submitter/date, reply text, preview/download if authorized।
- **বাটন, interaction ও navigation:** Inspect; note adequacy; request more if needed।
- **Data/API contract:** GET /officer/cases/{id}/evidence। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Scoped file access; unsafe file rejected। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 09 — Request Additional Evidence

- **অবস্থান:** `/officer/cases/[id] (dialog)` — section।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Requested items, reason, citizen-visible message, confirmation।
- **বাটন, interaction ও navigation:** Submit request; status evidence requested; notification।
- **Data/API contract:** POST /officer/cases/{id}/evidence-requests। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Reason required; same case ID। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 10 — Correction Decision

- **অবস্থান:** `/officer/cases/[id] (section)` — section।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Target document/field, old value, proposed/approved value, evidence refs, reason, version।
- **বাটন, interaction ও navigation:** Choose approve/reject/refer; preview; no auto-copy।
- **Data/API contract:** GET /officer/cases/{id}/decision-context। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Target explicit; stale version rejected। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 11 — Application Approval

- **অবস্থান:** `/officer/cases/[id] (dialog)` — section।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Old/new value, selected target, evidence, reason, confirmation।
- **বাটন, interaction ও navigation:** Approve transaction; revision/audit/notification; lock decision।
- **Data/API contract:** POST /officer/cases/{id}/approve। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Only selected field changes; duplicate approval blocked। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 12 — Application Rejection

- **অবস্থান:** `/officer/cases/[id] (dialog)` — section।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Reason, evidence insufficiency explanation, citizen-visible preview।
- **বাটন, interaction ও navigation:** Confirm reject; timeline/notification; no document revision।
- **Data/API contract:** POST /officer/cases/{id}/reject। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Reason required; document unchanged। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 13 — Application Referral

- **অবস্থান:** `/officer/cases/[id] (dialog)` — section।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Eligible destination officer/authority, reason, assignment preview।
- **বাটন, interaction ও navigation:** Confirm refer; same case ID; old assignment access revoked per policy।
- **Data/API contract:** POST /officer/cases/{id}/refer। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Invalid destination denied; history retained। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 14 — Document Revision Preview

- **অবস্থান:** `/officer/cases/[id] (dialog)` — section।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Target, current version, field diff, evidence, proposed next version।
- **বাটন, interaction ও navigation:** Back to edit decision or confirm approval; preview itself writes nothing।
- **Data/API contract:** GET /officer/cases/{id}/revision-preview। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** No write until approval; conflict refresh। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 15 — Completed Applications

- **অবস্থান:** `/officer/history (filter)` — section।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Approved/rejected cases within authorized history, case ID, date, outcome।
- **বাটন, interaction ও navigation:** Filter and open read-only history।
- **Data/API contract:** GET /officer/history?status=completed। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** No editing completed case। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 16 — Application History

- **অবস্থান:** `/officer/history` — বিদ্যমান route।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Timeline list, assignment/decision dates, case ID, status, authorized history।
- **বাটন, interaction ও navigation:** Open historical case snapshot; filter।
- **Data/API contract:** GET /officer/history। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Historical access policy enforced। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 17 — Officer Analytics

- **অবস্থান:** `/officer/analytics` — বিদ্যমান route।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Assigned/completed counts, status breakdown, processing duration if available, date filter।
- **বাটন, interaction ও navigation:** Filter and drill into authorized queue।
- **Data/API contract:** GET /officer/analytics। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** No invented metrics; no global private data। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 18 — Notifications

- **অবস্থান:** `/officer (notification panel)` — section।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** New assignment, evidence reply, referral events, unread count।
- **বাটন, interaction ও navigation:** Mark read; open authorized case।
- **Data/API contract:** GET /officer/notifications, PATCH /officer/notifications/{id}। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Reassigned case access rechecked। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 19 — Officer Profile & Settings

- **অবস্থান:** `/officer (profile panel)` — section।
- **প্রবেশাধিকার:** Officer role ও assigned case scope; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Staff name, role, assignment scope, language, session controls।
- **বাটন, interaction ও navigation:** Save locale; logout; no self-role escalation।
- **Data/API contract:** GET /officer/me, PATCH /officer/settings। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Role read-only; logout invalidates session। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।


## সিস্টেম অ্যাডমিন

### পেজ 01 — Admin Login

- **অবস্থান:** `/admin/login` — বিদ্যমান route।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Staff identifier/password, demo notice, generic error।
- **বাটন, interaction ও navigation:** Authenticate admin role; dashboard।
- **Data/API contract:** POST /staff/auth/login। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Officer/citizen denied। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 02 — Admin Dashboard

- **অবস্থান:** `/admin` — বিদ্যমান route।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Synthetic citizen counts, registry integrity, case status, AI/system health, recent audit summary।
- **বাটন, interaction ও navigation:** Open corresponding filtered management page।
- **Data/API contract:** GET /admin/dashboard। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Counts backed by data; failure not zero। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 03 — Citizen Account Management

- **অবস্থান:** `/admin/users` — বিদ্যমান route।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Masked account list, status, identifier type, verified mobile masked, search/filter, account detail।
- **বাটন, interaction ও navigation:** Authorized suspend/reactivate with reason and confirmation; no password view or identity edit।
- **Data/API contract:** GET /admin/users, POST /admin/users/{id}/status। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Audit status change; no arbitrary document edit। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 04 — Officer Management

- **অবস্থান:** `/admin/users (staff tab)` — section।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Staff list, role, assignment scope, status, workload।
- **বাটন, interaction ও navigation:** Manage permitted staff status/assignment; confirm reason।
- **Data/API contract:** GET /admin/officers, PATCH /admin/officers/{id}। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** No unauthorized role escalation। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 05 — Roles & Permissions

- **অবস্থান:** `/admin/roles` — বিদ্যমান route।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Role matrix, permission descriptions, assigned users, change preview।
- **বাটন, interaction ও navigation:** Authorized role assignment with reason; audit; prevent self-escalation।
- **Data/API contract:** GET /admin/roles, POST /admin/role-assignments। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Server enforces role matrix। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 06 — Document Registry Management

- **অবস্থান:** `/admin/documents` — বিদ্যমান route।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Type counts, masked registry records, missing links, version/integrity status, filters।
- **বাটন, interaction ও navigation:** Inspect integrity issue; route to review; no direct field edit।
- **Data/API contract:** GET /admin/documents, /integrity। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Read-only registry; no arbitrary correction। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 07 — Family Relationship Integrity

- **অবস্থান:** `/admin/family` — বিদ্যমান route।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Unresolved parent/marriage references, duplicates, graph/list, evidence status।
- **বাটন, interaction ও navigation:** Inspect reference; assign review; no name-based linking।
- **Data/API contract:** GET /admin/family/issues, POST /assign। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** No extended family expansion or automatic links। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 08 — Unresolved Identity & Relationship Issues

- **অবস্থান:** `/admin/family (issues tab)` — section।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Issue ID, type, conflicting references, source, status, assigned reviewer।
- **বাটন, interaction ও navigation:** Filter, inspect, assign; record resolution through authorized review।
- **Data/API contract:** GET /admin/integrity/issues। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Missing evidence remains unresolved। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 09 — Application Assignment

- **অবস্থান:** `/admin/governance (assignment tab)` — section।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Submitted case queue, current assignment, eligible officers, workload, reason।
- **বাটন, interaction ও navigation:** Assign/reassign with confirmation; preserve case ID; notify।
- **Data/API contract:** GET /admin/cases, POST /admin/cases/{id}/assign। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Draft excluded; no admin decision। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 10 — Application Monitoring

- **অবস্থান:** `/admin/governance (monitor tab)` — section।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Case counts/status, assignment, aging if available, timeline summary।
- **বাটন, interaction ও navigation:** Filter; inspect permitted metadata; route assignment issue।
- **Data/API contract:** GET /admin/cases। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** No approval/rejection as admin। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 11 — AI Management

- **অবস্থান:** `/admin/ai` — বিদ্যমান route।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Comparison service status, rule/model version, capabilities, mock/live label, errors।
- **বাটন, interaction ও navigation:** Inspect health; authorized configuration preview; no AI approval।
- **Data/API contract:** GET /admin/ai/status। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Unavailable capability clearly marked। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 12 — AI Evaluation & Performance

- **অবস্থান:** `/admin/ai (evaluation tab)` — section।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Dataset version, case counts, expected/actual, category metrics, failed examples, run date।
- **বাটন, interaction ও navigation:** Filter results; run approved synthetic evaluation if supported।
- **Data/API contract:** GET /admin/ai/evaluations, POST /runs। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** No fabricated scores; synthetic scope। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 13 — Knowledge Base Management

- **অবস্থান:** `/admin/knowledge` — বিদ্যমান route।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Source title, authority, URL/reference, version/date, review state, content preview।
- **বাটন, interaction ও navigation:** Draft/review/publish/archive with reason; only reviewed content available to Setu।
- **Data/API contract:** GET /admin/knowledge, POST /admin/knowledge/{id}/review। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Unreviewed source excluded। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 14 — RAG Source Management

- **অবস্থান:** `/admin/knowledge (index tab)` — section।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Reviewed source list, indexing status/version, last run, errors, planned label if absent।
- **বাটন, interaction ও navigation:** Request indexing/retry only when integration available।
- **Data/API contract:** GET /admin/knowledge/index-status, POST /index। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** No live RAG claim without evidence। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 15 — MCP Management

- **অবস্থান:** `/admin/mcp` — বিদ্যমান route।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Allowed tools, scopes, read/write capability, connection state, planned/mock label।
- **বাটন, interaction ও navigation:** Inspect scope; enable only approved integration; no unrestricted execution।
- **Data/API contract:** GET /admin/mcp/status। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Unavailable tools disabled; no secret display। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 16 — System Governance

- **অবস্থান:** `/admin/governance` — বিদ্যমান route।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Policy version, review rules, assignment policy, consent policy, audit links।
- **বাটন, interaction ও navigation:** Review proposed policy changes; authorized publish with audit।
- **Data/API contract:** GET /admin/governance, POST /policy-versions। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** No fabricated government policy। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 17 — Audit Logs

- **অবস্থান:** `/admin/audit` — বিদ্যমান route।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Event ID, actor role, action, resource reference, timestamp, outcome, filters।
- **বাটন, interaction ও navigation:** Open event detail; read-only; redact sensitive values।
- **Data/API contract:** GET /admin/audit। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** No edit/delete; no password/OTP in logs। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 18 — Security & Consent Monitoring

- **অবস্থান:** `/admin/governance (security tab)` — section।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Consent version counts, revocation events, denied access aggregates, policy status।
- **বাটন, interaction ও navigation:** Filter; inspect authorized audit metadata।
- **Data/API contract:** GET /admin/security/summary। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** No unnecessary private content; revocation reflected। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 19 — System Analytics

- **অবস্থান:** `/admin/analytics` — বিদ্যমান route।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Dataset totals, document type distribution, mismatch/case status counts, date range, source timestamps।
- **বাটন, interaction ও navigation:** Filter; drill into authorized aggregate detail।
- **Data/API contract:** GET /admin/analytics। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** No unsupported metrics; clear denominator। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 20 — System Health

- **অবস্থান:** `/admin/settings (health tab)` — section।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Frontend/API/DB/AI component state, last check, error summary, mock/live labels।
- **বাটন, interaction ও navigation:** Refresh/retry health check; no secret or stack trace।
- **Data/API contract:** GET /admin/health। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Failure shown as unavailable; no false healthy। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।

### পেজ 21 — System Settings

- **অবস্থান:** `/admin/settings` — বিদ্যমান route।
- **প্রবেশাধিকার:** Admin role ও নির্দিষ্ট permission; login public entry।
- **পেজের ভেতরে (উপর থেকে নিচে):** Locale/default UI, demo mode status, supported configuration, version, security constraints।
- **বাটন, interaction ও navigation:** Save permitted settings with confirmation/audit; no secret edit or deployment।
- **Data/API contract:** GET /admin/settings, PATCH /admin/settings। API-তে সংশ্লিষ্ট record-এর ID, status ও version ব্যবহার; UI-তে অনুমোদিত field মাত্র।
- **Validation ও ফলাফল:** Invalid config rejected; demo label cannot silently disappear। Invalid action-এ স্পষ্ট error, input বজায় থাকবে; successful mutation-এর পর server data পুনরায় fetch করে status দেখাতে হবে।
- **Acceptance test:** উল্লিখিত action-এর সফল ও প্রত্যাখ্যাত পথ, reload/back navigation, loading/empty/error (প্রযোজ্য হলে), keyboard ও 360/768/1280px পরীক্ষা। কোনো mutation না থাকলে read-only behavior যাচাই।


## ৪. Cross-page acceptance ও delivery gate

| প্রবাহ | চূড়ান্ত যাচাই |
|---|---|
| Registration | NID দ্বিতীয় active phone এবং BRN-only মায়ের phone; exact verified_mobile; duplicate block |
| Login | shared phone ambiguity, middle seven, OTP expiry/resend/reuse, consent, logout |
| Identity | BRN→NID upgrade-এ একই citizen/account/case history |
| Family | immediate family only, dedup, unresolved references, private document denial |
| Setu | raw comparison → persistent draft → explicit submit → একই case ID |
| Officer | evidence request/reply, explicit target approval, revision, notification; reject/refer আলাদাভাবে |
| Persistence | refresh ও backend restart-এর পর account/case/decision অক্ষুণ্ণ |
| Admin | scoped assignment, audit, no arbitrary document edit |

## ৫. AI coding agent-এর কাজের নিয়ম

প্রথমে repository, AGENTS.md, current routes, mock API, schema ও tests পড়তে হবে। এই specification-এর section-কে অকারণে আলাদা route বানাবে না। Existing `/dashboard/*` canonical রাখবে; legacy redirects যাচাই করবে। Shared components ও typed API adapter ব্যবহার করবে; mock ও live data পৃথক label। কোনো endpoint/DB field বিদ্যমান বলে অনুমান নয়। পরিবর্তনের আগে requirement→route→API→test mapping তৈরি; সংশ্লিষ্ট role-এর positive/negative test লিখবে। Typecheck, lint, production build, Playwright চালিয়ে actual result DELIVERY_REPORT.md-এ লিখবে। Test skip বা assertion দুর্বল করে pass দেখানো নয়। অনুমতি ছাড়া push/deploy/delete নয়।

## ৬. বর্তমান প্রমাণ ও সীমাবদ্ধতা

শেয়ার করা Windows রিপোর্ট অনুযায়ী Next.js build-এ ৪২টি page generation এবং Microsoft Edge 159.0.4402.78-এ ১০/১০ E2E pass; এটি mock frontend-এর রিপোর্ট। Live Spring Boot/PostgreSQL/SMS/AI integration প্রমাণিত নয়। Recovery, NID upgrade, Setu draft থেকে final decision এবং পৃথক reject/refer test-এর ফল ওই রিপোর্টে আলাদাভাবে নেই। এই specification-এ ৮টি public, ৩০টি citizen, ১৯টি officer, ২১টি admin logical screen রয়েছে; সবগুলো physical route নয়। মূল repository ও প্রথম submission সরাসরি পরিদর্শন করা হয়নি; প্রস্তাবিত route/API/section placement implementation-এর আগে যাচাইযোগ্য সিদ্ধান্ত।
