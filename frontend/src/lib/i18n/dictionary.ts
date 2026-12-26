export const LOCALES = ["bn", "en"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "bn";

/**
 * Mismatch classes are referenced by key everywhere so the UI never depends on
 * a colour alone to convey status.
 */
export const MISMATCH_KEYS = [
  "consistent",
  "spellingVariation",
  "criticalMismatch",
  "missingInformation",
  "unresolvedRelationship",
  "reviewRequired",
] as const;

export type MismatchKey = (typeof MISMATCH_KEYS)[number];

export const DOCUMENT_IDS = [
  "birth-registration",
  "nid",
  "ssc",
  "hsc",
  "passport",
  "marriage",
] as const;

export type DocumentId = (typeof DOCUMENT_IDS)[number];

const bn = {
  htmlLang: "bn",
  dir: "ltr",
  meta: {
    title: "নথিসেতু — নাগরিক নথি যাচাই, পারিবারিক সম্পর্ক ও সংশোধন সহায়তা",
    description:
      "নথিসেতু একটি সমন্বিত ডিজিটাল প্ল্যাটফর্ম, যা জন্মনিবন্ধনকে পরিচয়-সূত্র ধরে নাগরিকের নথিগুলো সংযুক্ত করে, অসংগতি শনাক্ত করে এবং প্রমাণভিত্তিক সংশোধনের প্রস্তুতিতে সহায়তা করে।",
  },
  brand: {
    name: "নথিসেতু",
    latin: "NothiSetu",
    tagline: "এক নাগরিক, এক পরিচয়",
    homeLabel: "নথিসেতু — হোম",
  },
  demo: {
    badge: "সমন্বিত নাগরিক সেবা",
    inline: "৫,০০০ নিবন্ধিত নাগরিকের তথ্য সংযুক্ত",
    notice:
      "নথিসেতু জন্মনিবন্ধনকে পরিচয়-সূত্র ধরে নাগরিকের নথি যাচাই, প্রমাণভিত্তিক পারিবারিক সম্পর্ক ও সংশোধন প্রক্রিয়ায় সহায়তা করে। চূড়ান্ত সিদ্ধান্ত সর্বদা দায়িত্বপ্রাপ্ত কর্মকর্তার হাতে।",
  },
  a11y: {
    skipToContent: "মূল অংশে যান",
    openMenu: "মেনু খুলুন",
    closeMenu: "মেনু বন্ধ করুন",
    primaryNav: "প্রধান মেনু",
    footerNav: "ফুটার মেনু",
    languageSwitch: "ভাষা পরিবর্তন করুন",
    languageTo: "English-এ দেখুন",
    exampleRegion: "নমুনা যাচাই রিপোর্ট",
  },
  nav: {
    about: "পরিচিতি",
    services: "সেবা",
    howItWorks: "কীভাবে কাজ করে",
    setu: "সেতু AI",
    roles: "ব্যবহারকারী",
    privacy: "গোপনীয়তা",
    faq: "প্রশ্নোত্তর",
    help: "সাহায্য",
    login: "লগইন",
    register: "নিবন্ধন করুন",
    officerLogin: "কর্মকর্তা লগইন",
  },
  hero: {
    eyebrow: "নথির অমিল থেকে সমাধান পর্যন্ত",
    title: "আপনার সব নথি এক পরিচয়ে, অমিলসহ স্পষ্ট।",
    subtitle:
      "জন্মনিবন্ধনকে পরিচয়-সূত্র ধরে নথিসেতু আপনার জন্মনিবন্ধন, NID, শিক্ষাসনদ, পাসপোর্ট ও বিবাহ নিবন্ধন মিলিয়ে দেখে। কোথায় অমিল, কেন অমিল, কী প্রমাণ লাগবে — সবকিছু একসাথে।",
    primaryCta: "নিবন্ধন করুন",
    secondaryCta: "লগইন করুন",
    note: "নিবন্ধনের জন্য NID বা জন্মনিবন্ধন নম্বর এবং সংশ্লিষ্ট active মোবাইল নম্বর প্রয়োজন।",
    stats: [
      { value: "৫,০০০", label: "নিবন্ধিত নাগরিক" },
      { value: "৬", label: "ধরনের নথি" },
      { value: "৬", label: "অসংগতির শ্রেণি" },
    ],
  },
  report: {
    title: "নমুনা যাচাই রিপোর্ট",
    subject: "উদাহরণ: বাবার নাম যাচাই",
    columnDocument: "নথি",
    columnValue: "বাবার নাম",
    rows: [
      { document: "জন্মনিবন্ধন", value: "মোঃ আব্দুল করিম", status: "consistent" as MismatchKey },
      { document: "জাতীয় পরিচয়পত্র", value: "মোঃ আব্দুল করিম", status: "consistent" as MismatchKey },
      { document: "SSC সনদ", value: "মোঃ আব্দুল রহিম", status: "criticalMismatch" as MismatchKey },
      { document: "পাসপোর্ট", value: "MD ABDUL KARIM", status: "spellingVariation" as MismatchKey },
    ],
    verdictTitle: "ফলাফল: পর্যালোচনা প্রয়োজন",
    verdictBody:
      "SSC সনদে বাবার নামে গুরুত্বপূর্ণ পার্থক্য রয়েছে। সংশ্লিষ্ট পরিচয়-সূত্র ও প্রমাণ যাচাই করা প্রয়োজন।",
    disclaimer:
      "AI-এর শনাক্ত করা অসংগতি কোনো নথিকে জাল বা ভুল প্রমাণ করে না। চূড়ান্ত সিদ্ধান্ত দায়িত্বপ্রাপ্ত কর্মকর্তার।",
  },
  pillars: {
    items: [
      {
        title: "সব নথি এক পরিচয়ে",
        body: "জন্মনিবন্ধন নম্বরকে পরিচয়-সূত্র ধরে আপনার নথিগুলো একটি স্থায়ী Citizen ID-এর অধীনে সংযুক্ত হয়।",
      },
      {
        title: "অমিল আগেই ধরা পড়ে",
        body: "নাম, বাবা-মায়ের নাম, জন্মতারিখ ও পরিচয় নম্বর নথিভেদে তুলনা করে সম্ভাব্য অসংগতি চিহ্নিত হয়।",
      },
      {
        title: "সমাধানের স্পষ্ট পথ",
        body: "কোন নথি আগে সংশোধন করলে বাকিগুলো মিলবে এবং কী প্রমাণ লাগবে — কারণসহ ব্যাখ্যা পাবেন।",
      },
    ],
  },
  about: {
    eyebrow: "পরিচিতি",
    title: "একই নাগরিক, অথচ নথিভেদে আলাদা তথ্য।",
    body: "বাংলাদেশে একজন নাগরিকের নথি বিভিন্ন কর্তৃপক্ষের অধীনে তৈরি হয়। ফলে একই ব্যক্তির নাম, বাবা-মায়ের নাম বা জন্মতারিখ নথিভেদে আলাদা হয়ে যেতে পারে। নথিসেতু সেই পার্থক্যগুলো এক জায়গায় এনে দেখায় এবং সংশোধনের প্রস্তুতিতে সহায়তা করে।",
    problemsTitle: "সাধারণ সমস্যা",
    impactsTitle: "সম্ভাব্য প্রভাব",
    problems: [
      { problem: "নিজের নামের অসংগতি", impact: "পরিচয় যাচাইয়ে সমস্যা" },
      { problem: "বাবা-মায়ের নামের অসংগতি", impact: "শিক্ষাসনদ, NID ও পাসপোর্ট যাচাইয়ে সমস্যা" },
      { problem: "জন্মতারিখের পার্থক্য", impact: "বয়স ও পরিচয় যাচাইয়ে জটিলতা" },
      { problem: "বাংলা ও ইংরেজি নামের পার্থক্য", impact: "নথির তথ্য মেলাতে সমস্যা" },
      { problem: "পরস্পরবিরোধী তথ্য", impact: "কোন নথি সংশোধন করতে হবে তা নির্ধারণে সমস্যা" },
      { problem: "সঠিক প্রক্রিয়া অজানা", impact: "সময় ও পরিশ্রম বৃদ্ধি" },
    ],
  },
  documents: {
    eyebrow: "সেবা",
    title: "যে ছয় ধরনের নথি নথিসেতু মিলিয়ে দেখে।",
    subtitle:
      "প্রত্যেক নাগরিকের সব নথি থাকা বাধ্যতামূলক নয়। যেগুলো আছে, সেগুলোই পরিচয়-সূত্র ধরে সংযুক্ত হয়।",
    required: "আবশ্যিক পরিচয়-সূত্র",
    optional: "ঐচ্ছিক",
    detailsLabel: "বিস্তারিত দেখুন",
    scopeNote:
      "ড্রাইভিং লাইসেন্স এই প্রজেক্টের scope-এর বাইরে। নথিসেতু শুধু উপরের ছয় ধরনের নথি নিয়ে কাজ করে।",
    items: [
      {
        id: "birth-registration" as DocumentId,
        name: "জন্মনিবন্ধন",
        latin: "Birth Registration",
        purpose: "নাগরিকের মূল পরিচয়-সূত্র এবং বাবা-মায়ের সংযোগের ভিত্তি।",
        optional: false,
      },
      {
        id: "nid" as DocumentId,
        name: "জাতীয় পরিচয়পত্র",
        latin: "National ID",
        purpose: "প্রাপ্তবয়স্ক পরিচয় যাচাই ও active মোবাইল নম্বরের সংযোগ।",
        optional: true,
      },
      {
        id: "ssc" as DocumentId,
        name: "SSC সনদ",
        latin: "SSC Certificate",
        purpose: "মাধ্যমিক শিক্ষার সনদে নাম ও জন্মতারিখের তথ্য।",
        optional: true,
      },
      {
        id: "hsc" as DocumentId,
        name: "HSC সনদ",
        latin: "HSC Certificate",
        purpose: "উচ্চমাধ্যমিক সনদের তথ্য ও SSC-এর সঙ্গে সামঞ্জস্য।",
        optional: true,
      },
      {
        id: "passport" as DocumentId,
        name: "পাসপোর্ট",
        latin: "Passport",
        purpose: "ইংরেজি নাম ও transliteration-এর পার্থক্য যাচাই।",
        optional: true,
      },
      {
        id: "marriage" as DocumentId,
        name: "বিবাহ নিবন্ধন",
        latin: "Marriage Registration",
        purpose: "স্বামী/স্ত্রীর সম্পর্কের পরিচয়-সূত্র।",
        optional: true,
      },
    ],
  },
  flow: {
    eyebrow: "কীভাবে কাজ করে",
    title: "পরিচয় থেকে তুলনা, তুলনা থেকে সিদ্ধান্ত।",
    subtitle:
      "প্রতিটি ধাপ আলাদাভাবে দেখা যায়, তাই কোথায় কী হয়েছে তা বোঝা সহজ।",
    steps: [
      {
        title: "পরিচয় সংযোগ",
        body: "জন্মনিবন্ধন নম্বর ধরে আপনার নথিগুলো একটি স্থায়ী Citizen ID-তে যুক্ত হয়।",
      },
      {
        title: "পারিবারিক সম্পর্ক",
        body: "জন্ম ও বিবাহ নিবন্ধনের পরিচয়-সূত্র থেকে বাবা, মা, ভাই-বোন, স্বামী/স্ত্রী ও সন্তান শনাক্ত হয়।",
      },
      {
        title: "তথ্য তুলনা",
        body: "নাম, বাবা-মায়ের নাম, জন্মতারিখ, পরিচয় নম্বর ও ঠিকানা নথিভেদে তুলনা করা হয়।",
      },
      {
        title: "অসংগতি শনাক্তকরণ",
        body: "প্রতিটি পার্থক্য ছয়টি শ্রেণির একটিতে চিহ্নিত হয়, শুধু রং নয় — স্পষ্ট লেখাসহ।",
      },
      {
        title: "সেতু AI-এর ব্যাখ্যা",
        body: "কোন সমস্যা আগে সমাধান করা দরকার, কী প্রমাণ লাগবে এবং আবেদনের খসড়া কেমন হবে তা জানায়।",
      },
      {
        title: "কর্মকর্তার সিদ্ধান্ত",
        body: "আপনার সম্মতিতে জমা দেওয়া আবেদন কর্মকর্তা যাচাই করে সিদ্ধান্ত দেন; নথির নতুন version তৈরি হয়।",
      },
    ],
    familyTitle: "পারিবারিক সম্পর্ক যেভাবে তৈরি হয়",
    familyNote:
      "শুধু নামের মিল দেখে কোনো সম্পর্ক তৈরি হয় না। দাদা-দাদি, নানা-নানি ও দূরসম্পর্কের আত্মীয় এই graph-এ নেই।",
    familyRows: [
      { relation: "বাবা", basis: "জন্মনিবন্ধনে বাবার পরিচয়-সূত্র" },
      { relation: "মা", basis: "জন্মনিবন্ধনে মায়ের পরিচয়-সূত্র" },
      { relation: "ভাই-বোন", basis: "অন্তত একজন অভিন্ন বাবা বা মা" },
      { relation: "স্বামী/স্ত্রী", basis: "বিবাহ নিবন্ধনের পরিচয়-সূত্র" },
      { relation: "সন্তান", basis: "সন্তানের জন্মনিবন্ধনে নাগরিকের পরিচয়" },
    ],
    legendTitle: "অসংগতির ছয় শ্রেণি",
  },
  mismatch: {
    consistent: { label: "Consistent", meaning: "তথ্য সামঞ্জস্যপূর্ণ" },
    spellingVariation: { label: "Spelling Variation", meaning: "বানানগত পার্থক্য" },
    criticalMismatch: { label: "Critical Mismatch", meaning: "গুরুত্বপূর্ণ তথ্যগত অসংগতি" },
    missingInformation: { label: "Missing Information", meaning: "প্রয়োজনীয় তথ্য অনুপস্থিত" },
    unresolvedRelationship: { label: "Unresolved Relationship", meaning: "সম্পর্কের প্রমাণ অসম্পূর্ণ" },
    reviewRequired: { label: "Review Required", meaning: "মানুষের পর্যালোচনা প্রয়োজন" },
  },
  setu: {
    eyebrow: "সেতু AI",
    title: "প্রস্তুতি সেতুর। সিদ্ধান্ত আপনার ও কর্তৃপক্ষের।",
    subtitle:
      "সেতু আপনার অনুমোদিত তথ্য ও পর্যালোচিত উৎস ব্যবহার করে ব্যাখ্যা দেয় এবং আবেদনের খসড়া তৈরি করে।",
    askTitle: "Ask Mode",
    askBody: "নথি ও নিয়ম নিয়ে বাংলায় প্রশ্ন করুন; প্রাসঙ্গিক সূত্রসহ ব্যাখ্যা পান।",
    actionTitle: "Action Mode",
    actionBody:
      "আপনার অনুমতিতে তথ্য সাজিয়ে আবেদনের খসড়া তৈরি করে। আপনার স্পষ্ট সম্মতি ছাড়া কিছুই জমা হয় না।",
    capabilitiesTitle: "সেতু যা করে",
    capabilities: [
      "নথির তথ্য বিশ্লেষণ",
      "অসংগতির কারণ ব্যাখ্যা",
      "অনুমোদিত পারিবারিক সম্পর্ক বিশ্লেষণ",
      "কোন সমস্যা আগে সমাধান করতে হবে তার নির্ভরতা বিশ্লেষণ",
      "প্রয়োজনীয় প্রমাণ সম্পর্কে নির্দেশনা",
      "নিজের আবেদনের অবস্থা ব্যাখ্যা",
    ],
    limitsTitle: "সেতু যা করে না",
    limits: [
      "কোনো সরকারি নথি নিজে সংশোধন করে না",
      "চূড়ান্ত সিদ্ধান্ত বা সত্যতার ঘোষণা দেয় না",
      "জালিয়াতির রায় দেয় না",
      "আপনার অনুমোদন ছাড়া আবেদন জমা দেয় না",
    ],
    chat: {
      channel: "পরিবার-যাচাই",
      userName: "রাকিব",
      userMessage: "আমার SSC সনদে বাবার নাম আলাদা কেন?",
      aiName: "সেতু",
      aiBadge: "AI",
      aiMessage:
        "জন্মনিবন্ধন ও NID-তে বাবার নাম ‘মোঃ আব্দুল করিম’, কিন্তু SSC সনদে ‘মোঃ আব্দুল রহিম’ রয়েছে। এটি বানানগত নয়, নামগত পার্থক্য — তাই পর্যালোচনা প্রয়োজন।",
      aiFollowUp: "পরবর্তী ধাপ: SSC সংশোধনের জন্য জন্মনিবন্ধন ও বাবার NID-এর কপি প্রস্তুত রাখুন।",
      inputPlaceholder: "সেতুকে লিখুন…",
      disabledNote: "এটি কেবল নমুনা কথোপকথন — এখানে কোনো বার্তা পাঠানো যায় না।",
    },
  },
  workflow: {
    eyebrow: "সিদ্ধান্ত প্রক্রিয়া",
    title: "প্রতিটি আবেদনের পেছনে একজন দায়িত্বপ্রাপ্ত মানুষ।",
    subtitle: "প্রতিটি আবেদন একটি স্বতন্ত্র Case ID দিয়ে পরিচালিত হয় এবং সম্পূর্ণ ইতিহাস সংরক্ষিত থাকে।",
    decisionsTitle: "কর্মকর্তার সম্ভাব্য সিদ্ধান্ত",
    decisions: [
      { label: "Approve", body: "সংশোধন অনুমোদন — নথির নতুন version তৈরি হয়।" },
      { label: "Reject", body: "কারণসহ প্রত্যাখ্যান।" },
      { label: "Request Evidence", body: "অতিরিক্ত প্রমাণ চাওয়া; পর্যালোচনা চলতে থাকে।" },
      { label: "Refer", body: "অন্য কর্মকর্তার কাছে পাঠানো; Case ID অপরিবর্তিত থাকে।" },
    ],
    lifecycleTitle: "Case lifecycle",
    lifecycle: ["খসড়া", "জমা", "পর্যালোচনা", "প্রমাণ চাওয়া", "সিদ্ধান্ত", "নতুন version"],
  },
  roles: {
    eyebrow: "ব্যবহারকারী",
    title: "কে কী করতে পারেন।",
    subtitle: "প্রতিটি ভূমিকার প্রবেশাধিকার আলাদা, এবং সম্পর্ক থাকলেই অন্যের নথি দেখা যায় না।",
    citizen: {
      title: "নাগরিক",
      body: "নিজের নথি, পরিবার ও অসংগতি দেখে সংশোধনের আবেদন করতে পারেন।",
      points: [
        "নিজের সংযুক্ত নথি read-only দেখা",
        "অনুমোদিত পারিবারিক সম্পর্ক দেখা",
        "অসংগতির রিপোর্ট ও ব্যাখ্যা",
        "প্রমাণসহ সংশোধনের আবেদন ও অগ্রগতি",
      ],
      cta: "নাগরিক লগইন",
    },
    officer: {
      title: "সরকারি কর্মকর্তা",
      body: "নিজের উপর অর্পিত আবেদন যাচাই করে প্রমাণভিত্তিক সিদ্ধান্ত দেন।",
      points: [
        "অর্পিত আবেদনের তালিকা ও বিস্তারিত",
        "নথি তুলনা ও AI রিপোর্ট পর্যালোচনা",
        "প্রমাণ যাচাই ও অতিরিক্ত প্রমাণের অনুরোধ",
        "Approve, Reject, Request Evidence বা Refer",
      ],
      cta: "কর্মকর্তা লগইন",
    },
  },
  privacy: {
    eyebrow: "গোপনীয়তা ও নিরাপত্তা",
    title: "আপনার তথ্য, আপনার সম্মতিতে।",
    subtitle: "সংবেদনশীল নথির জন্য বিশ্বাস জরুরি, তাই নকশার কেন্দ্রে আছে সম্মতি ও জবাবদিহি।",
    items: [
      { title: "সম্মতিভিত্তিক ব্যবহার", body: "কোন তথ্য কী কাজে ব্যবহার হবে তা স্পষ্ট অনুমতির ভিত্তিতে।" },
      { title: "সীমিত প্রবেশাধিকার", body: "পারিবারিক সম্পর্ক থাকলেই অন্য সদস্যের ব্যক্তিগত নথি দেখা যায় না।" },
      { title: "অডিট লগ", body: "কে কখন কোন তথ্য দেখেছে বা বদলেছে, তার রেকর্ড সংরক্ষিত থাকে।" },
      { title: "ন্যূনতম তথ্য", body: "যাচাইয়ের জন্য যতটুকু প্রয়োজন, ঠিক ততটুকু তথ্যই ব্যবহার করা হয়।" },
    ],
    note: "উল্লিখিত সুরক্ষা ব্যবস্থা পূর্ণাঙ্গ সিস্টেমের নকশাগত লক্ষ্য। এই ডেমোতে বাস্তব পরিচয় বা নথি সংগ্রহ করা হয় না।",
  },
  faq: {
    eyebrow: "প্রশ্নোত্তর",
    title: "শুরু করার আগে যা জানা দরকার।",
    subtitle: "আরও প্রশ্ন থাকলে সাহায্য অংশে দেখুন।",
    items: [
      {
        question: "নথিসেতু কি সরকারি সেবা?",
        answer:
          "না। এটি একটি স্বাধীন, পরীক্ষামূলক প্রোটোটাইপ। কোনো সরকারি সংস্থার অনুমোদন বা সংযোগ দাবি করা হচ্ছে না।",
      },
      {
        question: "AI কি নিজেই আমার নথি সংশোধন করে দেবে?",
        answer:
          "না। সেতু AI সম্ভাব্য অসংগতি শনাক্ত করে ও ব্যাখ্যা দেয়। সরকারি নথি পরিবর্তনের ক্ষমতা কেবল দায়িত্বপ্রাপ্ত কর্মকর্তার।",
      },
      {
        question: "জন্মনিবন্ধনই কেন মূল পরিচয়-সূত্র?",
        answer:
          "কারণ এটি নাগরিক ও বাবা-মায়ের সংযোগের প্রথম রেকর্ড। তবে জন্মনিবন্ধনের তথ্যও স্বয়ংক্রিয়ভাবে নির্ভুল ধরা হয় না; প্রমাণের ভিত্তিতে সেটিও সংশোধনযোগ্য।",
      },
      {
        question: "পরিবারের সদস্যরা কি আমার নথি দেখতে পারবেন?",
        answer:
          "না। পারিবারিক সম্পর্ক শুধু যাচাইয়ের জন্য ব্যবহৃত হয়। সম্পর্ক থাকলেই অন্য সদস্যের ব্যক্তিগত নথিতে প্রবেশাধিকার পাওয়া যায় না।",
      },
      {
        question: "আমার সব নথি না থাকলে কি ব্যবহার করা যাবে?",
        answer:
          "হ্যাঁ। সব নথি থাকা বাধ্যতামূলক নয়। যেগুলো আছে সেগুলোই তুলনা করা হয়, আর অনুপস্থিত তথ্য আলাদাভাবে চিহ্নিত হয়।",
      },
      {
        question: "বাংলা ও ইংরেজি দুই ভাষায় ব্যবহার করা যাবে?",
        answer:
          "হ্যাঁ। বাংলা ডিফল্ট ভাষা, আর হেডার থেকে English-এ বদলে নেওয়া যায়।",
      },
    ],
  },
  help: {
    eyebrow: "সাহায্য",
    title: "আটকে গেলে কোথায় যাবেন।",
    items: [
      { title: "নিবন্ধন করতে পারছেন না?", body: "NID বা জন্মনিবন্ধন নম্বর এবং সংশ্লিষ্ট active মোবাইল নম্বর ঠিক আছে কি না দেখে নিন।" },
      { title: "OTP আসেনি?", body: "নির্দিষ্ট সময় পর আবার পাঠানোর সুযোগ থাকবে। ডেমোতে কোনো বাস্তব SMS পাঠানো হয় না।" },
      { title: "আবেদনের অগ্রগতি জানতে চান?", body: "লগইন করে আবেদনের Case ID ধরে সম্পূর্ণ timeline দেখতে পারবেন।" },
    ],
    note: "এটি একটি ডেমো প্রোটোটাইপ, তাই এখানে কোনো হটলাইন বা বাস্তব সহায়তা কেন্দ্র নেই।",
  },
  cta: {
    title: "সঠিক নথি। নিশ্চিন্ত আগামী।",
    body: "নথির জটিলতা পেরিয়ে সম্ভাবনার সেতু গড়ি একসাথে।",
    primary: "নিবন্ধন করুন",
    secondary: "লগইন করুন",
  },
  footer: {
    tagline: "নাগরিকের নথি যাচাই, পারিবারিক সম্পর্ক ও সংশোধন সহায়তার সমন্বিত প্রোটোটাইপ।",
    exploreTitle: "দেখুন",
    accessTitle: "প্রবেশ",
    legalTitle: "তথ্য",
    copyright: "© ২০২৬ নথিসেতু। পরীক্ষামূলক প্রোটোটাইপ।",
  },
  placeholder: {
    badge: "পরবর্তী ধাপ",
    title: "এই পেজটি এখনো তৈরি হয়নি।",
    body: "নথিসেতুর এই অংশ পরবর্তী ধাপে যুক্ত হবে। আপাতত হোম পেজ থেকে প্রজেক্টের সম্পূর্ণ ধারণা দেখে নিতে পারেন।",
    back: "হোম পেজে ফিরুন",
  },
  notFound: {
    badge: "৪০৪",
    title: "পেজটি খুঁজে পাওয়া যায়নি।",
    body: "আপনি যে ঠিকানায় যেতে চেয়েছেন সেটি নেই বা সরানো হয়েছে।",
  },
};

export type Dict = typeof bn;

const en: Dict = {
  htmlLang: "en",
  dir: "ltr",
  meta: {
    title: "NothiSetu — Citizen Document Verification, Family Mapping and Correction Support",
    description:
      "NothiSetu is a unified digital platform that links a citizen's documents through their birth registration reference, detects mismatches, and helps prepare evidence-based correction requests.",
  },
  brand: {
    name: "NothiSetu",
    latin: "নথিসেতু",
    tagline: "One citizen, one identity",
    homeLabel: "NothiSetu — home",
  },
  demo: {
    badge: "Unified Citizen Portal",
    inline: "5,000 registered citizen records linked",
    notice:
      "NothiSetu assists citizens in verifying documents, reviewing evidence-based family relationships, and preparing correction applications. Final approval always belongs to authorized officers.",
  },
  a11y: {
    skipToContent: "Skip to main content",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    primaryNav: "Primary navigation",
    footerNav: "Footer navigation",
    languageSwitch: "Change language",
    languageTo: "বাংলায় দেখুন",
    exampleRegion: "Sample verification report",
  },
  nav: {
    about: "About",
    services: "Documents",
    howItWorks: "How it works",
    setu: "Setu AI",
    roles: "Roles",
    privacy: "Privacy",
    faq: "FAQ",
    help: "Help",
    login: "Log in",
    register: "Register",
    officerLogin: "Officer log in",
  },
  hero: {
    eyebrow: "From document mismatch to resolution",
    title: "Every document under one identity, with the gaps made clear.",
    subtitle:
      "Using the birth registration number as the identity anchor, NothiSetu compares your birth record, NID, education certificates, passport and marriage registration — showing where they disagree, why, and what evidence you need.",
    primaryCta: "Register",
    secondaryCta: "Log in",
    note: "Registration needs an NID or birth registration number and the active mobile number linked to it.",
    stats: [
      { value: "5,000", label: "registered citizens" },
      { value: "6", label: "document types" },
      { value: "6", label: "mismatch classes" },
    ],
  },
  report: {
    title: "Sample verification report",
    subject: "Example: father's name check",
    columnDocument: "Document",
    columnValue: "Father's name",
    rows: [
      { document: "Birth registration", value: "মোঃ আব্দুল করিম", status: "consistent" },
      { document: "National ID", value: "মোঃ আব্দুল করিম", status: "consistent" },
      { document: "SSC certificate", value: "মোঃ আব্দুল রহিম", status: "criticalMismatch" },
      { document: "Passport", value: "MD ABDUL KARIM", status: "spellingVariation" },
    ],
    verdictTitle: "Result: review required",
    verdictBody:
      "The SSC certificate carries a materially different father's name. The related identity reference and supporting evidence need to be checked.",
    disclaimer:
      "A mismatch flagged by AI does not prove that a document is forged or wrong. The final decision rests with the assigned officer.",
  },
  pillars: {
    items: [
      {
        title: "One identity for every document",
        body: "The birth registration number anchors your documents to a single permanent Citizen ID.",
      },
      {
        title: "Mismatches surface early",
        body: "Names, parents' names, dates of birth and identity numbers are compared across documents to flag likely problems.",
      },
      {
        title: "A clear path to a fix",
        body: "See which document to correct first so the rest line up, what evidence is needed, and the reasoning behind it.",
      },
    ],
  },
  about: {
    eyebrow: "About",
    title: "One citizen, yet different details on every document.",
    body: "In Bangladesh a citizen's documents are issued by different authorities, so the same person's name, parents' names or date of birth can differ from one record to the next. NothiSetu brings those differences together in one place and helps prepare a correction.",
    problemsTitle: "Common problem",
    impactsTitle: "Likely impact",
    problems: [
      { problem: "Inconsistent personal name", impact: "Identity verification fails" },
      { problem: "Inconsistent parents' names", impact: "Certificate, NID and passport checks fail" },
      { problem: "Different dates of birth", impact: "Age and identity disputes" },
      { problem: "Bangla and English name differences", impact: "Records cannot be matched" },
      { problem: "Contradictory details", impact: "Unclear which document to correct" },
      { problem: "Unknown correction process", impact: "Wasted time and effort" },
    ],
  },
  documents: {
    eyebrow: "Documents",
    title: "The six document types NothiSetu compares.",
    subtitle:
      "Not every citizen holds every document. Whatever exists is linked through the identity reference.",
    required: "Required identity anchor",
    optional: "Optional",
    detailsLabel: "View details",
    scopeNote:
      "Driving licences are outside the scope of this project. NothiSetu works only with the six document types above.",
    items: [
      {
        id: "birth-registration" as DocumentId,
        name: "Birth registration",
        latin: "জন্মনিবন্ধন",
        purpose: "The primary identity anchor and the basis for parent links.",
        optional: false,
      },
      {
        id: "nid" as DocumentId,
        name: "National ID",
        latin: "জাতীয় পরিচয়পত্র",
        purpose: "Adult identity verification and the linked active mobile number.",
        optional: true,
      },
      {
        id: "ssc" as DocumentId,
        name: "SSC certificate",
        latin: "SSC সনদ",
        purpose: "Name and date of birth as recorded in secondary education.",
        optional: true,
      },
      {
        id: "hsc" as DocumentId,
        name: "HSC certificate",
        latin: "HSC সনদ",
        purpose: "Higher secondary details and their agreement with SSC.",
        optional: true,
      },
      {
        id: "passport" as DocumentId,
        name: "Passport",
        latin: "পাসপোর্ট",
        purpose: "English spelling and transliteration differences.",
        optional: true,
      },
      {
        id: "marriage" as DocumentId,
        name: "Marriage registration",
        latin: "বিবাহ নিবন্ধন",
        purpose: "The identity reference for a spouse relationship.",
        optional: true,
      },
    ],
  },
  flow: {
    eyebrow: "How it works",
    title: "From identity to comparison, from comparison to decision.",
    subtitle: "Each step is visible on its own, so it is clear what happened where.",
    steps: [
      {
        title: "Identity linking",
        body: "The birth registration number ties your documents to one permanent Citizen ID.",
      },
      {
        title: "Family references",
        body: "Birth and marriage references identify parents, siblings, spouse and children.",
      },
      {
        title: "Field comparison",
        body: "Names, parents' names, dates of birth, identity numbers and addresses are compared across documents.",
      },
      {
        title: "Mismatch detection",
        body: "Every difference is placed in one of six classes, always with explicit text and not colour alone.",
      },
      {
        title: "Setu AI explains",
        body: "What to resolve first, what evidence is needed, and a draft of the correction request.",
      },
      {
        title: "Officer decision",
        body: "With your consent the case goes to an officer, who reviews it and creates a new document version.",
      },
    ],
    familyTitle: "How family relationships are established",
    familyNote:
      "No relationship is inferred from matching names alone. Grandparents and extended relatives are not part of this graph.",
    familyRows: [
      { relation: "Father", basis: "Father's reference on the birth registration" },
      { relation: "Mother", basis: "Mother's reference on the birth registration" },
      { relation: "Sibling", basis: "At least one shared parent" },
      { relation: "Spouse", basis: "Reference on the marriage registration" },
      { relation: "Child", basis: "The citizen named as a parent on a child's birth record" },
    ],
    legendTitle: "The six mismatch classes",
  },
  mismatch: {
    consistent: { label: "Consistent", meaning: "Details agree" },
    spellingVariation: { label: "Spelling Variation", meaning: "A spelling difference" },
    criticalMismatch: { label: "Critical Mismatch", meaning: "A material disagreement" },
    missingInformation: { label: "Missing Information", meaning: "Required detail absent" },
    unresolvedRelationship: { label: "Unresolved Relationship", meaning: "Relationship evidence incomplete" },
    reviewRequired: { label: "Review Required", meaning: "Human review needed" },
  },
  setu: {
    eyebrow: "Setu AI",
    title: "Setu prepares. You and the authority decide.",
    subtitle:
      "Setu works only from information you have authorised and from reviewed sources, then drafts the request for you.",
    askTitle: "Ask mode",
    askBody: "Ask about your documents and the rules in Bangla, and get an explanation with its sources.",
    actionTitle: "Action mode",
    actionBody:
      "With your permission it arranges the details into a draft request. Nothing is submitted without your explicit confirmation.",
    capabilitiesTitle: "What Setu does",
    capabilities: [
      "Analyse document details",
      "Explain the cause of a mismatch",
      "Analyse authorised family relationships",
      "Work out which problem must be solved first",
      "Guide you on the evidence required",
      "Explain the status of your own applications",
    ],
    limitsTitle: "What Setu never does",
    limits: [
      "Change a government document itself",
      "Declare a final decision or the truth",
      "Deliver a fraud verdict",
      "Submit an application without your approval",
    ],
    chat: {
      channel: "family-check",
      userName: "Rakib",
      userMessage: "Why is my father's name different on the SSC certificate?",
      aiName: "Setu",
      aiBadge: "AI",
      aiMessage:
        "The birth registration and NID both read ‘মোঃ আব্দুল করিম’, while the SSC certificate reads ‘মোঃ আব্দুল রহিম’. That is a different name rather than a spelling variation, so it needs review.",
      aiFollowUp: "Next step: keep the birth registration and your father's NID ready for the SSC correction.",
      inputPlaceholder: "Write to Setu…",
      disabledNote: "This is a sample conversation only — no message can be sent here.",
    },
  },
  workflow: {
    eyebrow: "Decision process",
    title: "A responsible person stands behind every application.",
    subtitle: "Each application runs under its own Case ID and keeps a complete history.",
    decisionsTitle: "Decisions an officer can take",
    decisions: [
      { label: "Approve", body: "The correction is approved and a new document version is created." },
      { label: "Reject", body: "Rejected with a stated reason." },
      { label: "Request Evidence", body: "More evidence is requested; the review continues." },
      { label: "Refer", body: "Passed to another officer; the Case ID stays the same." },
    ],
    lifecycleTitle: "Case lifecycle",
    lifecycle: ["Draft", "Submitted", "Under review", "Evidence requested", "Decision", "New version"],
  },
  roles: {
    eyebrow: "Roles",
    title: "Who can do what.",
    subtitle: "Each role has its own access, and a family link alone never opens someone else's documents.",
    citizen: {
      title: "Citizen",
      body: "See your own documents, family and mismatches, then request a correction.",
      points: [
        "Read-only view of your linked documents",
        "Your authorised family relationships",
        "Mismatch reports with explanations",
        "Correction requests with evidence and progress",
      ],
      cta: "Citizen log in",
    },
    officer: {
      title: "Government officer",
      body: "Review the applications assigned to you and decide on the evidence.",
      points: [
        "The list and detail of assigned applications",
        "Document comparison and the AI report",
        "Evidence review and further requests",
        "Approve, Reject, Request Evidence or Refer",
      ],
      cta: "Officer log in",
    },
  },
  privacy: {
    eyebrow: "Privacy and security",
    title: "Your data, used with your consent.",
    subtitle: "Sensitive documents demand trust, so consent and accountability sit at the centre of the design.",
    items: [
      { title: "Consent-based use", body: "What is used and why is always covered by explicit permission." },
      { title: "Scoped access", body: "A family relationship alone does not open another member's private documents." },
      { title: "Audit log", body: "Who viewed or changed what, and when, is recorded." },
      { title: "Minimal data", body: "Only the details required for the check are used." },
    ],
    note: "These safeguards are design goals for the full system. This demo collects no real identity or document.",
  },
  faq: {
    eyebrow: "FAQ",
    title: "What to know before you start.",
    subtitle: "For anything else, see the help section.",
    items: [
      {
        question: "Is NothiSetu a government service?",
        answer:
          "No. It is an independent, experimental prototype. No approval from or connection to any government body is claimed.",
      },
      {
        question: "Will the AI correct my documents by itself?",
        answer:
          "No. Setu AI detects and explains likely mismatches. Only the assigned officer can change a government record.",
      },
      {
        question: "Why is birth registration the identity anchor?",
        answer:
          "It is the first record linking a citizen to their parents. Even so, its details are not assumed correct — with evidence, it can be corrected too.",
      },
      {
        question: "Can my family see my documents?",
        answer:
          "No. Family relationships are used for verification only. A relationship never grants access to another member's private documents.",
      },
      {
        question: "Can I use it without all my documents?",
        answer:
          "Yes. No document is mandatory beyond the birth record. Whatever exists is compared, and anything absent is flagged separately.",
      },
      {
        question: "Is it available in both Bangla and English?",
        answer: "Yes. Bangla is the default, and you can switch to English from the header.",
      },
    ],
  },
  help: {
    eyebrow: "Help",
    title: "Where to go when you are stuck.",
    items: [
      { title: "Cannot register?", body: "Check that the NID or birth registration number and the linked active mobile number are correct." },
      { title: "No OTP received?", body: "You can request another after the cooldown. No real SMS is sent in this demo." },
      { title: "Want your application status?", body: "Log in and open the Case ID to see the full timeline." },
    ],
    note: "This is a demo prototype, so there is no hotline or real support desk here.",
  },
  cta: {
    title: "Documents that agree. A future without doubt.",
    body: "Let us build the bridge past document complexity, together.",
    primary: "Register",
    secondary: "Log in",
  },
  footer: {
    tagline: "An integrated prototype for citizen document verification, family mapping and correction support.",
    exploreTitle: "Explore",
    accessTitle: "Access",
    legalTitle: "Information",
    copyright: "© 2026 NothiSetu. Experimental prototype.",
  },
  placeholder: {
    badge: "Next phase",
    title: "This page has not been built yet.",
    body: "This part of NothiSetu arrives in a later phase. For now, the home page covers the full concept.",
    back: "Back to home",
  },
  notFound: {
    badge: "404",
    title: "We could not find that page.",
    body: "The address you asked for does not exist or has been moved.",
  },
};

export const dictionary: Record<Locale, Dict> = { bn, en };
