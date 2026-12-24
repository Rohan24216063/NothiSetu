"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { SetuIntro, type IntroPhase } from "../components/Intro";
import { Guide, StickyGuide } from "../components/Guide";
import { AtlasHero, ConnectedSection, FamilySection, LearningSection } from "../components/Atlas";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  ArrowRight,
  Check,
  Plus,
  X,
  Menu,
  Search,
  Bell,
  LayoutDashboard,
  Files,
  Users,
  MessageSquare,
  Settings,
  ShieldCheck,
  LockKeyhole,
  Fingerprint,
  ScanLine,
  Sparkles,
  FileText,
  GraduationCap,
  BookOpen,
  CreditCard,
  Globe,
  Car,
  Map,
  AlertCircle,
  CircleCheck,
  Upload,
  Eye,
  History,
  Workflow,
  WandSparkles,
  CheckCheck,
  CircleHelp,
  LogOut,
} from "lucide-react";

function Brand({ light = false }: { light?: boolean }) {
  return (
    <a
      href="?intro=1"
      title="Replay Setu intro"
      className={`brand ${light ? "light" : ""}`}
      aria-label="NothiSetu home"
    >
      <span className="brand-symbol">
        <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <path
            d="M7 29V18a13 13 0 0 1 26 0v11M14 29V18a6 6 0 0 1 12 0v11M4 30h32"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span>
        নথিসেতু<span className="brand-dot">.</span>
      </span>
    </a>
  );
}
function Reveal({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: reduced ? 0 : 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.6 }}
    >
      {children}
    </motion.div>
  );
}
function Label({ children }: { children: ReactNode }) {
  return (
    <div className="eyebrow">
      <span />
      {children}
    </div>
  );
}
const docs = [
  "জাতীয় পরিচয়পত্র",
  "জন্মনিবন্ধন",
  "SSC সনদ",
  "পাসপোর্ট",
  "HSC সনদ",
];
const docIcons = [CreditCard, FileText, GraduationCap, Globe, BookOpen];

function Dashboard({ en, onOpen }: { en: boolean; onOpen: () => void }) {
  const [selected, setSelected] = useState(0);
  const items = en
    ? [
        "National ID",
        "Birth certificate",
        "SSC certificate",
        "Passport",
        "HSC certificate",
      ]
    : docs;
  return (
    <div className="dashboard-window">
      <div className="window-top">
        <div className="window-dots">
          <i />
          <i />
          <i />
        </div>
        <div className="address">
          <LockKeyhole size={10} /> app.nothisetu.demo
        </div>
        <span className="demo-label">
          {en ? "INTERACTIVE DEMO" : "ইন্টারঅ্যাকটিভ ডেমো"}
        </span>
      </div>
      <div className="dashboard-body">
        <aside className="app-sidebar">
          <Brand />
          <div className="workspace-label">
            {en ? "MY WORKSPACE" : "আমার ওয়ার্কস্পেস"}
          </div>
          <button className="side-item active">
            <LayoutDashboard size={16} />
            {en ? "Overview" : "ওভারভিউ"}
          </button>
          <button className="side-item" onClick={onOpen}>
            <Files size={16} />
            {en ? "My documents" : "আমার নথি"}
            <span>5</span>
          </button>
          <a className="side-item" href="#family">
            <Users size={16} />
            {en ? "Family" : "পরিবার"}
          </a>
          <a className="side-item" href="#assistant">
            <Sparkles size={16} />
            {en ? "AI assistant" : "AI সহকারী"}
          </a>
          <div className="sidebar-bottom">
            <div className="mini-secure">
              <ShieldCheck size={18} />
              <strong>
                {en ? "Your private space" : "আপনার ব্যক্তিগত পরিসর"}
              </strong>
              <small>{en ? "Sample data only" : "সব তথ্যই নমুনা"}</small>
            </div>
            <button className="side-item" onClick={onOpen}>
              <Settings size={15} />
              {en ? "Settings" : "সেটিংস"}
            </button>
            <div className="sidebar-user">
              <span className="avatar">র</span>
              <div>
                <strong>{en ? "Rakib Hasan" : "রাকিব হাসান"}</strong>
                <small>{en ? "Demo account" : "ডেমো অ্যাকাউন্ট"}</small>
              </div>
              <LogOut size={14} />
            </div>
          </div>
        </aside>
        <div className="app-main">
          <div className="app-breadcrumb">
            {en ? "Workspace" : "ওয়ার্কস্পেস"} <span>/</span>{" "}
            <strong>{en ? "Overview" : "ওভারভিউ"}</strong>
            <div className="app-top-icons">
              <Search size={16} />
              <Bell size={16} />
              <span className="avatar small">র</span>
            </div>
          </div>
          <div className="app-content">
            <div className="app-greeting">
              <div>
                <p>
                  {en
                    ? "YOUR DOCUMENTS, IN SYNC"
                    : "নথি হোক নির্ভুল, জীবন হোক সহজ"}
                </p>
                <h3>{en ? "Welcome back, Rakib" : "স্বাগতম, রাকিব 👋"}</h3>
                <span>
                  {en
                    ? "Let’s make sure your next step is a smooth one."
                    : "আপনার পরবর্তী পদক্ষেপ হোক নিশ্চিন্তে।"}
                </span>
              </div>
              <button className="button small-button" onClick={onOpen}>
                <Plus size={14} />
                {en ? "Add document" : "নথি যোগ করুন"}
              </button>
            </div>
            <div className="stats-row">
              {[
                [en ? "Total documents" : "মোট নথি", "০৫", Files],
                [en ? "Information matched" : "তথ্য মিলেছে", "০৪", CircleCheck],
                [en ? "Needs review" : "যাচাই প্রয়োজন", "০১", ScanLine],
              ].map(([s, v, I], i) => {
                const Icon = I as typeof Files;
                return (
                  <div className="stat" key={i}>
                    <span className={`stat-icon s-${i}`}>
                      <Icon size={17} />
                    </span>
                    <div>
                      <small>{String(s)}</small>
                      <strong>
                        {en
                          ? String(i === 0 ? "05" : i === 1 ? "04" : "01")
                          : String(v)}
                      </strong>
                    </div>
                    <span className="stat-trend">{i === 2 ? "!" : "↗"}</span>
                  </div>
                );
              })}
            </div>
            <div className="mismatch-alert">
              <AlertCircle size={19} />
              <div>
                <strong>
                  {en
                    ? "A small mismatch. Worth a closer look."
                    : "একটি ছোট অমিল, নজর দেওয়া জরুরি।"}
                </strong>
                <p>
                  {en
                    ? "Your mother’s name on the SSC certificate differs from the NID."
                    : "আপনার SSC সনদে মায়ের নামের বানান NID-এর সাথে মিলছে না।"}
                </p>
              </div>
              <a href="#advisor">
                {en ? "View report" : "রিপোর্ট দেখুন"}
                <ArrowUpRight size={13} />
              </a>
            </div>
            <div className="documents-title">
              <h4>{en ? "Your documents" : "আপনার নথিগুলো"}</h4>
              <button onClick={onOpen}>
                {en ? "View all" : "সব দেখুন"}
                <ArrowRight size={13} />
              </button>
            </div>
            <div className="document-grid">
              {items.map((d, i) => {
                const Icon = docIcons[i];
                return (
                  <button
                    key={d}
                    className={`doc-card ${i === 2 ? "needs-check" : ""} ${selected === i ? "selected-doc" : ""}`}
                    onClick={() => setSelected(i)}
                    aria-pressed={selected === i}
                  >
                    <div className="doc-card-head">
                      <span className={`document-icon d-${i}`}>
                        <Icon size={23} />
                      </span>
                      <span className={`doc-status ${i === 2 ? "warn" : ""}`}>
                        {i === 2 ? (
                          <AlertCircle size={11} />
                        ) : (
                          <CircleCheck size={11} />
                        )}{" "}
                        {i === 2
                          ? en
                            ? "Review"
                            : "যাচাই বাকি"
                          : en
                            ? "Matched"
                            : "মিলেছে"}
                      </span>
                    </div>
                    <strong>{d}</strong>
                    <small>
                      {i === 2 ? "RAKIB HASAN" : "MD. RAKIBUL HASAN"}
                    </small>
                    <div className="doc-lines">
                      <i />
                      <i />
                    </div>
                    <div className="doc-card-footer">
                      <LockKeyhole size={10} />
                      {en ? "Demo document" : "নমুনা নথি"}
                      <ArrowUpRight size={11} />
                    </div>
                  </button>
                );
              })}
              <button className="upload-card" onClick={onOpen}>
                <span>
                  <Plus size={21} />
                </span>
                <strong>{en ? "Add a document" : "নতুন নথি যোগ করুন"}</strong>
                <small>PDF, JPG, PNG</small>
              </button>
            </div>
            <div className="app-bottom-note">
              <Sparkles size={13} />
              {en
                ? `${items[selected]} selected · sample data, no real documents stored.`
                : `${items[selected]} নির্বাচিত · এটি নমুনা, বাস্তব নথি সংরক্ষিত নয়।`}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const chatContent = [
  {
    title: "নামের বানান",
    en: "Name spelling",
    question: "আমার পাসপোর্টের আবেদন বারবার আটকে যাচ্ছে কেন?",
    eq: "Why does my passport application keep getting stuck?",
    answer:
      "আপনার SSC সনদে ‘Rakib Hasan’, কিন্তু NID-তে ‘Md. Rakibul Hasan’ আছে। এই অমিলটি যাচাই করা প্রয়োজন। SSC সংশোধন একটি সম্ভাব্য পথ—প্রমাণ ও বর্তমান নিয়ম দেখে সিদ্ধান্ত নিন।",
    ea: "Your SSC says ‘Rakib Hasan’, while your NID says ‘Md. Rakibul Hasan’. This needs review. Correcting the SSC is one possible route; check the evidence and current rules first.",
    foot: "সম্ভাব্য কম খরচের পথ · চূড়ান্ত সিদ্ধান্ত কর্তৃপক্ষের",
    ef: "Potential lower-cost route · authority makes the final decision",
  },
  {
    title: "জন্মতারিখ",
    en: "Date of birth",
    question: "মা আর সন্তানের জন্মতারিখ কি ঠিক আছে?",
    eq: "Are the mother’s and child’s birth dates consistent?",
    answer:
      "নমুনা নথিতে মা ও সন্তানের বয়সের ব্যবধান অস্বাভাবিক কম। এটি তথ্যভুলের সম্ভাব্য সংকেত, কোনো সিদ্ধান্ত নয়। মূল জন্মসনদ ও প্রাসঙ্গিক প্রমাণ দিয়ে মানুষের যাচাই দরকার।",
    ea: "The sample documents show an unusually small age gap. This is a possible data issue, not a conclusion. A human should review the original certificates and evidence.",
    foot: "সম্ভাব্য অমিল · মানবীয় পর্যালোচনা প্রয়োজন",
    ef: "Possible mismatch · human review required",
  },
  {
    title: "নতুন আবেদন",
    en: "New application",
    question: "নথি সংশোধনের আবেদনটা তৈরি করে দাও।",
    eq: "Help prepare my correction application.",
    answer:
      "আপনার সম্মতিতে নমুনা তথ্য দিয়ে খসড়া প্রস্তুত করেছি। নাম, জন্মতারিখ ও সংযুক্তি নিজে মিলিয়ে নিন। জমা দেওয়ার আগে একবার দেখে নিন? আপনার স্পষ্ট অনুমতি ছাড়া কিছু জমা হবে না।",
    ea: "I prepared a draft using sample information. Please review the name, date of birth and attachments before submission. Nothing is submitted without your explicit permission.",
    foot: "খসড়া প্রস্তুত · কোনো আবেদন জমা হয়নি",
    ef: "Draft prepared · nothing submitted",
  },
  {
    title: "সন্তানের নথি",
    en: "Child’s documents",
    question: "আমার সন্তানের জন্মসনদে বাবার নামটা মিলিয়ে দেখো।",
    eq: "Check the father’s name on my child’s birth certificate.",
    answer:
      "অনুমোদিত অভিভাবকের সম্মতিতে সন্তানের জন্মসনদ ও বাবার NID-এর নমুনা তথ্য তুলনা করা হয়েছে। একটি বানানের পার্থক্য আছে। মূল নথি দেখে নিশ্চিত করুন—শুধু নাম মেলাকে পরিচয়ের প্রমাণ ধরা হয় না।",
    ea: "With an authorized guardian’s consent, the sample birth certificate and father’s NID were compared. There is a spelling difference. Verify the originals; a name match alone does not prove identity.",
    foot: "অভিভাবকের নিয়ন্ত্রণে · সীমিত তথ্য ব্যবহার",
    ef: "Guardian-controlled · minimum data used",
  },
];

export default function Home() {
  const [introPhase, setIntroPhase] = useState<IntroPhase>("checking");
  const [en, setEn] = useState(false),
    [mobileMenu, setMobileMenu] = useState(false),
    [tab, setTab] = useState(0),
    [faq, setFaq] = useState<number | null>(0),
    [modal, setModal] = useState(false),
    [demoStep, setDemoStep] = useState(0);
  const closeRef = useRef<HTMLButtonElement>(null);
  const reduced = useReducedMotion();
  const t = (bn: string, eng: string) => (en ? eng : bn);
  useEffect(() => {
    try { setEn(localStorage.getItem("nothisetu:language") === "en"); } catch { /* Optional preference. */ }
  }, []);
  const toggleLanguage = () => {
    const next = !en;
    try { localStorage.setItem("nothisetu:language", next ? "en" : "bn"); } catch { /* Optional preference. */ }
    setEn(next);
  };
  useEffect(() => {
    document.documentElement.lang = en ? "en" : "bn";
  }, [en]);
  useEffect(() => {
    if (!modal) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModal(false);
      if (e.key === "Tab") {
        const focusables = Array.from(
          document.querySelectorAll<HTMLElement>(
            '[role="dialog"] button, [role="dialog"] a',
          ),
        );
        const first = focusables[0],
          last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener("keydown", handler);
    return () => {
      document.body.style.overflow = original;
      window.removeEventListener("keydown", handler);
    };
  }, [modal]);
  const openDemo = () => { window.location.assign("/register"); };
  const nav = [
    ["কীভাবে কাজ করে", "How it works", "how-it-works"],
    ["বৈশিষ্ট্য", "Features", "features"],
    ["নিরাপত্তা", "Security", "security"],
    ["প্রশ্নোত্তর", "FAQ", "faq"],
  ];
  const faqData = [
    [
      "নথিসেতু কি সরকারি সেবা?",
      "Is NothiSetu a government service?",
      "না। এটি International AI Builders Congress 2026-এর জন্য তৈরি একটি স্বাধীন প্রোটোটাইপ। কোনো সরকারি সংস্থার অনুমোদন বা সংযোগ দাবি করা হচ্ছে না।",
      "No. This is an independent prototype for International AI Builders Congress 2026, not an official or government-endorsed service.",
    ],
    [
      "AI কি আমার নথি নিজে সংশোধন করে দেবে?",
      "Can the AI correct my official documents?",
      "না। AI সম্ভাব্য অমিল শনাক্ত ও সংশোধনের পথ বোঝাতে সাহায্য করে। সরকারি নথি পরিবর্তনের ক্ষমতা সংশ্লিষ্ট কর্তৃপক্ষের।",
      "No. AI helps identify possible discrepancies and explain correction routes. Only the relevant authority can amend official documents.",
    ],
    [
      "আমার বা পরিবারের তথ্য কি অন্যরা দেখতে পারবে?",
      "Who can access my family’s information?",
      "ডিজাইনে সম্মতি, সীমিত প্রবেশাধিকার ও অডিট লগ রাখার পরিকল্পনা আছে। এখানে শুধু কল্পিত নমুনা তথ্য দেখানো হচ্ছে; বাস্তব নথি আপলোড করবেন না।",
      "The intended design includes consent, restricted access and audit logs. This demo uses fictional data only. Please do not upload real documents.",
    ],
    [
      "এই ডেমো ব্যবহার করতে কি খরচ হবে?",
      "Does this demo cost anything?",
      "ডেমো দেখতে কোনো খরচ নেই। সংশোধন পরামর্শে দেখানো খরচ ও সময় কেবল নমুনা; আসল ফি ও প্রক্রিয়া সরকারি উৎস থেকে যাচাই করতে হবে।",
      "The demo is free to explore. Cost and time estimates shown are examples only; verify actual fees and processes with official sources.",
    ],
    [
      "বাংলা ও ইংরেজি দুই ভাষায় ব্যবহার করা যাবে?",
      "Does it support Bangla and English?",
      "হ্যাঁ, এই হোম পেইজে বাংলা ও English ভাষা বদলে দেখা যায়। পূর্ণ অ্যাপে দুই ভাষায় নথি যাচাই ও সহায়তা দেওয়ার লক্ষ্য রয়েছে।",
      "Yes. This home page supports Bangla and English. Bilingual document review and assistance are planned for the full application.",
    ],
    [
      "কখন থেকে বাস্তব নথি দিয়ে ব্যবহার করা যাবে?",
      "When can I use it with real documents?",
      "এখন এটি ডিজাইন ও কাজের ধারণা দেখানোর প্রোটোটাইপ। নিরাপত্তা পরীক্ষা, প্রয়োজনীয় অনুমোদন ও যাচাই প্রক্রিয়া সম্পন্ন না হওয়া পর্যন্ত বাস্তব সেবা চালু নয়।",
      "It is currently a design prototype. Real use will require security testing, necessary approvals and a verified operational process.",
    ],
  ];
  return (
    <main className={en ? "english" : ""}>
      <SetuIntro en={en} phase={introPhase} setPhase={setIntroPhase} />
      <div className="site-content" data-intro={introPhase} inert={introPhase !== "done"}>
      <a className="skip-link" href="#main-content">
        {t("মূল অংশে যান", "Skip to content")}
      </a>
      <header className="header">
        <div className="container navbar">
          <Brand />
          <nav
            className="desktop-nav"
            aria-label={t("প্রধান মেনু", "Main navigation")}
          >
            {nav.map(([bn, eng, id]) => (
              <a href={`#${id}`} key={id}>
                {t(bn, eng)}
              </a>
            ))}
          </nav>
          <div className="nav-actions">
            <button
              className="language-button"
              aria-label={t("Switch to English", "বাংলায় দেখুন")}
              onClick={toggleLanguage}
            >
              <Globe size={15} />
              <span>{en ? "বাংলা" : "EN"}</span>
            </button>
            <button className="button nav-login" onClick={() => window.location.assign("/login")}>
              {t("লগইন করুন", "Log in")}
              <ArrowUpRight size={15} />
            </button>
            <button
              className="menu-toggle"
              onClick={() => setMobileMenu(!mobileMenu)}
              aria-expanded={mobileMenu}
              aria-label="Toggle menu"
            >
              {mobileMenu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        {mobileMenu && (
          <nav className="mobile-nav">
            {nav.map(([bn, eng, id]) => (
              <a key={id} href={`#${id}`} onClick={() => setMobileMenu(false)}>
                {t(bn, eng)}
              </a>
            ))}
            <button
              className="button"
              onClick={() => {
                setMobileMenu(false);
                window.location.assign("/login");
              }}
            >
              {t("লগইন করুন", "Log in")}
            </button>
          </nav>
        )}
      </header>

      <AtlasHero t={t} en={en} onStart={openDemo} revealed={introPhase === "landing" || introPhase === "done"} ready={introPhase === "done"} />
      <ConnectedSection t={t} />
      <FamilySection t={t} />
      <LearningSection t={t} />
      <section className="section container modes-section" id="assistant">
        <Guide pose="chat" side="right" text={t("যেকোনো প্রশ্ন বাংলায় করুন, আমি উত্তর দেব।", "Ask me anything in Bangla or English.")} />
        <Reveal className="section-heading centered">
          <Label>
            {t("এক সহকারী, দুইভাবে পাশে", "ONE ASSISTANT. TWO WAYS TO HELP.")}
          </Label>
          <h2>
            {t("জানতে চান, নাকি এগোতে চান?", "Need an answer? Or a next step?")}
          </h2>
        </Reveal>
        <div className="mode-grid">
          <Reveal className="mode-card ask-card">
            <div className="mode-icon">
              <MessageSquare size={25} />
            </div>
            <span className="mode-label">ASK MODE</span>
            <h3>
              {t(
                "প্রশ্ন করুন। পরিষ্কার বুঝুন।",
                "Ask a question. Find clarity.",
              )}
            </h3>
            <p>
              {t(
                "নথি আর নিয়ম নিয়ে প্রশ্ন করুন বাংলায়। প্রাসঙ্গিক সূত্রসহ সহজ ব্যাখ্যা পাওয়ার লক্ষ্য নিয়ে তৈরি।",
                "Ask about documents and procedures in your own language, with clear explanations and relevant sources.",
              )}
            </p>
            <div className="mini-question">
              <CircleHelp size={17} />
              {t(
                "নামের বানান আলাদা হলে কী করব?",
                "What if my name is spelled differently?",
              )}
            </div>
            <a
              className="text-link"
              href="#assistant"
              onClick={() => setTab(0)}
            >
              {t("কথোপকথন দেখুন", "See a conversation")}
              <ArrowRight size={15} />
            </a>
          </Reveal>
          <Reveal className="mode-card agent-card">
            <div className="mode-icon">
              <WandSparkles size={25} />
            </div>
            <span className="mode-label">AGENT MODE</span>
            <h3>
              {t(
                "প্রস্তুতি AI-এর। সিদ্ধান্ত আপনার।",
                "AI prepares. You decide.",
              )}
            </h3>
            <p>
              {t(
                "আপনার অনুমতিতে তথ্য সাজিয়ে আবেদনের খসড়া প্রস্তুত করবে। জমা দেওয়ার আগে প্রতিটি ধাপে থাকবে আপনার নিয়ন্ত্রণ।",
                "Prepare an application draft with your permission. You stay in control, with review before anything is submitted.",
              )}
            </p>
            <div className="mini-approval">
              <span>
                <FileText size={16} />
                {t("আবেদনের খসড়া প্রস্তুত", "Application draft ready")}
              </span>
              <span className="approval-tag">
                {t("আপনার অনুমতির অপেক্ষায়", "Awaiting your review")}
              </span>
            </div>
            <a
              className="text-link"
              href="#assistant"
              onClick={() => setTab(2)}
            >
              {t("খসড়ার উদাহরণ দেখুন", "See a sample draft")}
              <ArrowRight size={15} />
            </a>
          </Reveal>
        </div>
      </section>

      <section className="security-section" id="security">
        <Guide pose="shield" side="left" text={t("আপনার তথ্য সুরক্ষিত, আপনার সম্মতি ছাড়া কিছুই না।", "Your data stays safe, nothing without consent.")} />
        <div className="container">
          <Reveal className="security-heading">
            <div className="security-seal">
              <ShieldCheck size={34} />
            </div>
            <Label>
              {t(
                "নিরাপত্তা ডিজাইনের শুরু থেকেই",
                "PRIVACY, FROM THE FIRST SKETCH",
              )}
            </Label>
            <h2>
              {t("আপনার তথ্য,", "Your information,")}
              <br />
              {t("আপনার নিয়ন্ত্রণে।", "under your control.")}
            </h2>
            <p>
              {t(
                "সংবেদনশীল নথির জন্য বিশ্বাস জরুরি। তাই আমাদের পরিকল্পনার কেন্দ্রে আছে গোপনীয়তা, স্বচ্ছতা আর আপনার সম্মতি।",
                "Sensitive documents call for thoughtful safeguards. Privacy, transparency and consent sit at the heart of our intended design.",
              )}
            </p>
          </Reveal>
          <div className="security-grid">
            {[
              [
                LockKeyhole,
                "এনক্রিপশন",
                "Encryption",
                "সংরক্ষণ ও আদান-প্রদানে সুরক্ষার পরিকল্পনা",
                "Planned protection in transit and at rest",
              ],
              [
                Fingerprint,
                "আপনার সম্মতি ছাড়া কিছু না",
                "Consent first",
                "তথ্য ব্যবহার ও পদক্ষেপে স্পষ্ট অনুমতি",
                "Explicit approval for data use and actions",
              ],
              [
                History,
                "কে কখন দেখেছে তার রেকর্ড",
                "Access visibility",
                "অনুমোদিত অ্যাক্সেসের অডিট লগ",
                "Audit trails for authorized access",
              ],
              [
                ShieldCheck,
                "ন্যূনতম তথ্য ব্যবহার",
                "Only what’s needed",
                "কাজের জন্য প্রয়োজনীয় তথ্যটুকুই",
                "Minimum information for the task",
              ],
            ].map(([I, bn, eng, desc, ed]) => {
              const Icon = I as typeof ShieldCheck;
              return (
                <Reveal className="security-card" key={String(eng)}>
                  <Icon size={23} />
                  <h3>{t(String(bn), String(eng))}</h3>
                  <p>{t(String(desc), String(ed))}</p>
                </Reveal>
              );
            })}
          </div>
          <p className="security-disclaimer">
            {t(
              "উল্লিখিত সুরক্ষা ব্যবস্থা পূর্ণাঙ্গ সিস্টেমের নকশাগত লক্ষ্য। এই ডেমোতে বাস্তব পরিচয় বা নথি সংগ্রহ করা হয় না।",
              "These safeguards are design goals for the full system. This demo does not collect real identity details or documents.",
            )}
          </p>
        </div>
      </section>

      <section className="section container steps-section" id="how-it-works">
        <Reveal className="section-heading centered">
          <Label>{t("সহজ শুরুর পথ", "A SIMPLER START")}</Label>
          <h2>
            {t("শুরু করুন মাত্র ৩ ধাপে।", "Three steps to a clearer picture.")}
          </h2>
          <p>
            {t(
              "জটিল প্রক্রিয়া নয়। নিজের তথ্য নিজে বুঝে নেওয়ার সহজ অভিজ্ঞতা।",
              "A simple, considered experience that puts understanding in your hands.",
            )}
          </p>
        </Reveal>
        <div className="steps-grid">
          <Reveal className="step">
            <div className="step-visual login-visual">
              <div className="tiny-login">
                <span className="mini-lock">
                  <Fingerprint size={22} />
                </span>
                <strong>
                  {t("আপনার পরিচয় দিয়ে শুরু", "Start with your identity")}
                </strong>
                <span className="fake-input">
                  {t(
                    "NID / জন্মনিবন্ধন নম্বর",
                    "NID / Birth registration number",
                  )}
                </span>
                <div className="otp-row">
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <i key={n}>•</i>
                  ))}
                </div>
                <span className="tiny-button">
                  {t("যাচাই করুন", "Verify identity")}
                  <ArrowRight size={11} />
                </span>
              </div>
            </div>
            <div className="step-caption">
              <span>01</span>
              <h3>{t("লগইন করুন", "Log in")}</h3>
            </div>
            <p>
              {t(
                "পূর্ণ অ্যাপে NID বা জন্মনিবন্ধন ও OTP-ভিত্তিক যাচাইয়ের পরিকল্পনা রয়েছে।",
                "NID or birth registration with OTP verification is planned for the full application.",
              )}
            </p>
          </Reveal>
          <Reveal className="step">
            <div className="step-visual">
              <div className="tiny-upload">
                <span>
                  <Upload size={26} />
                </span>
                <strong>{t("আপনার নথি যোগ করুন", "Add your document")}</strong>
                <small>PDF, JPG, PNG</small>
                <div className="upload-progress">
                  <FileText size={16} />
                  <span>
                    {t("জন্মসনদ.pdf", "birth-certificate.pdf")}
                    <i>
                      <b />
                    </i>
                  </span>
                  <CircleCheck size={14} />
                </div>
              </div>
            </div>
            <div className="step-caption">
              <span>02</span>
              <h3>{t("নথি যোগ করুন", "Add your documents")}</h3>
            </div>
            <p>
              {t(
                "ছবি বা PDF থেকে OCR তথ্য পড়বে। সংরক্ষণের আগে নিজে দেখে নিশ্চিত করবেন।",
                "OCR extracts details from an image or PDF. You review the information before saving.",
              )}
            </p>
          </Reveal>
          <Reveal className="step">
            <div className="step-visual">
              <div className="tiny-result">
                <span className="result-check">
                  <Check size={22} />
                </span>
                <strong>
                  {t("আপনার রিপোর্ট প্রস্তুত", "Your report is ready")}
                </strong>
                <div>
                  <span>
                    <CircleCheck size={13} />
                    {t("৪টি নথির তথ্য মিলেছে", "4 documents matched")}
                  </span>
                  <span className="result-warning">
                    <AlertCircle size={13} />
                    {t("১টি অমিল যাচাই প্রয়োজন", "1 discrepancy to review")}
                  </span>
                </div>
                <span className="tiny-report-link">
                  {t("পরবর্তী পদক্ষেপ দেখুন", "See next steps")}
                  <ArrowRight size={11} />
                </span>
              </div>
            </div>
            <div className="step-caption">
              <span>03</span>
              <h3>{t("ফলাফল দেখুন", "Understand the results")}</h3>
            </div>
            <p>
              {t(
                "সম্ভাব্য অমিলের রিপোর্ট ও পরবর্তী পদক্ষেপের পরামর্শ দেখুন একই জায়গায়।",
                "See potential discrepancies and suggestions for your next steps, all together.",
              )}
            </p>
          </Reveal>
        </div>
        <Reveal className="steps-cta">
          <button className="button" onClick={openDemo}>
            {t("এখনই শুরু করুন", "Explore the demo")}
            <ArrowUpRight size={18} />
          </button>
          <span>
            {t(
              "এখন শুধু নমুনা তথ্য দিয়ে ডেমো দেখুন",
              "Explore with sample data only",
            )}
          </span>
        </Reveal>
      </section>

      <section className="faq-section container" id="faq">
        <Reveal className="faq-heading">
          <Label>
            {t("কিছু প্রশ্ন, সহজ উত্তর", "A FEW QUESTIONS, CLEAR ANSWERS")}
          </Label>
          <h2>{t("জানতে চেয়েছেন?", "Good questions.")}</h2>
          <p>
            {t(
              "শুরু করার আগে যা জানা দরকার।",
              "A few things to know before you begin.",
            )}
          </p>
          <a className="text-link" href="#about">
            {t("প্রোটোটাইপ সম্পর্কে জানুন", "About this prototype")}
            <ArrowUpRight size={16} />
          </a>
        </Reveal>
        <div className="faq-list">
          {faqData.map((q, i) => (
            <div className={`faq-item ${faq === i ? "open" : ""}`} key={q[1]}>
              <h3>
                <button
                  aria-expanded={faq === i}
                  aria-controls={`faq-answer-${i}`}
                  id={`faq-question-${i}`}
                  onClick={() => setFaq(faq === i ? null : i)}
                >
                  {t(q[0], q[1])}
                  <Plus size={18} />
                </button>
              </h3>
              <div
                className="faq-answer"
                id={`faq-answer-${i}`}
                role="region"
                aria-labelledby={`faq-question-${i}`}
                hidden={faq !== i}
              >
                <p>{t(q[2], q[3])}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="final-cta container" id="about">
        <Guide pose="thumbs" side="right" text={t("চলুন শুরু করি! মাত্র ৩ ধাপেই তৈরি।", "Let’s begin! Just three steps.")} />
        <Reveal>
          <span className="cta-symbol">
            <svg viewBox="0 0 40 40" fill="none">
              <path
                d="M7 29V18a13 13 0 0 1 26 0v11M14 29V18a6 6 0 0 1 12 0v11M4 30h32"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <h2>
            {t("সঠিক নথি।", "Clearer documents.")}
            <br />
            {t("নিশ্চিন্ত আগামী।", "A more certain tomorrow.")}
          </h2>
          <p>
            {t(
              "নথির জটিলতা পেরিয়ে, সম্ভাবনার সেতু গড়ি একসাথে।",
              "Let’s build a bridge from paperwork to possibilities.",
            )}
          </p>
          <button className="button" onClick={openDemo}>
            {t("নথিসেতুর সাথে শুরু করুন", "Meet NothiSetu")}
            <ArrowUpRight size={18} />
          </button>
          <div className="prototype-note">
            {t(
              "একটি স্বাধীন Civic AI প্রোটোটাইপ · সরকারি সেবা নয়",
              "An independent Civic AI prototype · Not a government service",
            )}
          </div>
        </Reveal>
      </section>

      <footer className="footer container">
        <div className="footer-main">
          <div>
            <Brand />
            <p>{t("এক নাগরিক, এক পরিচয়", "One citizen. One identity.")}</p>
          </div>
          <div className="footer-links">
            <div>
              <strong>{t("নথিসেতু", "Explore")}</strong>
              <a href="#features">{t("বৈশিষ্ট্য", "Features")}</a>
              <a href="#how-it-works">{t("কীভাবে কাজ করে", "How it works")}</a>
              <a href="#assistant">{t("AI সহকারী", "AI assistant")}</a>
            </div>
            <div>
              <strong>{t("জেনে রাখুন", "Good to know")}</strong>
              <a href="#security">
                {t("গোপনীয়তা ও নিরাপত্তা", "Privacy & security")}
              </a>
              <a href="#faq">{t("প্রশ্নোত্তর", "FAQ")}</a>
              <a href="#about">
                {t("এই প্রোটোটাইপ সম্পর্কে", "About the prototype")}
              </a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © 2026{" "}
            {t(
              "নথিসেতু। সকল অধিকার সংরক্ষিত।",
              "NothiSetu. All rights reserved.",
            )}
          </span>
          <span>
            {t(
              "ইন্টারন্যাশনাল AI Builders Congress 2026-এর জন্য তৈরি",
              "Built for International AI Builders Congress 2026",
            )}
            <span className="bd-flag" />
          </span>
        </div>
      </footer>

      <AnimatePresence>
        {modal && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModal(false)}
          >
            <motion.div
              className="demo-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="modal-title"
              initial={{ y: 20, scale: 0.98 }}
              animate={{ y: 0, scale: 1 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                ref={closeRef}
                className="modal-close"
                aria-label={t("বন্ধ করুন", "Close")}
                onClick={() => setModal(false)}
              >
                <X size={20} />
              </button>
              <span className="modal-symbol">
                <Sparkles size={27} />
              </span>
              <Label>{t("শুধু নমুনা তথ্য", "SAMPLE DATA ONLY")}</Label>
              <h2 id="modal-title">
                {demoStep === 0
                  ? t("নথিসেতু ঘুরে দেখুন।", "Take a look around.")
                  : t("আপনার ডেমো প্রস্তুত।", "Your demo is ready.")}
              </h2>
              <p>
                {demoStep === 0
                  ? t(
                      "এটি একটি হোম পেইজ প্রোটোটাইপ। বাস্তব লগইন, OTP, নথি আপলোড বা সরকারি আবেদন এখানে চালু নেই। কোনো ব্যক্তিগত তথ্য দেবেন না।",
                      "This is a home page prototype. Real login, OTP, uploads and government applications are not connected. Please do not enter personal information.",
                    )
                  : t(
                      "রাকিবের কাল্পনিক নথি দিয়ে তৈরি ড্যাশবোর্ডে নথি বাছাই করুন, AI কথোপকথনের ট্যাব দেখুন, আর সংশোধনের নমুনা পরামর্শ ঘুরে দেখুন।",
                      "Explore Rakib’s fictional dashboard, switch between AI conversation examples, and review an illustrative correction advisor.",
                    )}
              </p>
              <div className="modal-demo-account">
                <span className="avatar">র</span>
                <div>
                  <strong>{t("রাকিব হাসান", "Rakib Hasan")}</strong>
                  <small>
                    {t(
                      "কাল্পনিক নাগরিক · কোনো বাস্তব NID নয়",
                      "Fictional citizen · no real NID",
                    )}
                  </small>
                </div>
                <ShieldCheck size={21} />
              </div>
              {demoStep === 0 ? (
                <button className="button" onClick={() => setDemoStep(1)}>
                  {t(
                    "নমুনা প্রোফাইল দিয়ে চালিয়ে যান",
                    "Continue with sample profile",
                  )}
                  <ArrowRight size={17} />
                </button>
              ) : (
                <a
                  className="button"
                  href="#main-content"
                  onClick={() => setModal(false)}
                >
                  {t("ড্যাশবোর্ড দেখুন", "View the dashboard")}
                  <ArrowRight size={17} />
                </a>
              )}
              <a
                href="#assistant"
                className="modal-secondary"
                onClick={() => setModal(false)}
              >
                {t("আগে AI-এর উদাহরণ দেখি", "See an AI example first")}
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    <StickyGuide />
      </div>
      </main>
  );
}
