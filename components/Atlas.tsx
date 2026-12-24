"use client";
import Image from "next/image";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight, ChevronLeft, ChevronRight, FileText, GraduationCap, CreditCard, Globe, BookOpen,
  Car, Map, Baby, Landmark, Home as HomeIcon, Search, Plus, Paperclip, Send, ShieldCheck,
  FolderOpen, ScanSearch, CircleCheck, Users, Bold, Italic, Link2, Mic, Hash, Fingerprint,
  Stethoscope, Briefcase, Receipt, Vote, LoaderCircle, Circle, ChevronDown, Settings, Headphones, MoreHorizontal, SquarePen,
} from "lucide-react";

type T = (bn: string, en: string) => string;

/* ---------- Robot with live eyes / antenna ---------- */
function LiveBot({ src, w, h, eyes, antenna, priority, className = "" }: {
  src: string; w: number; h: number;
  eyes: { l: [number, number]; r: [number, number]; ew: number; eh: number };
  antenna?: [number, number]; priority?: boolean; className?: string;
}) {
  return (
    <div className={`livebot ${className}`} style={{ aspectRatio: `${w}/${h}` }}>
      <Image src={src} alt="" fill sizes="(max-width: 700px) 60vw, 420px" priority={priority} style={{ objectFit: "contain" }} />
      {[eyes.l, eyes.r].map(([x, y], i) => (
        <span key={i} className="bot-eye" style={{ left: `${x}%`, top: `${y}%`, width: `${eyes.ew}%`, height: `${eyes.eh}%` }} />
      ))}
      {antenna && <span className="bot-antenna" style={{ left: `${antenna[0]}%`, top: `${antenna[1]}%` }} />}
    </div>
  );
}
const HERO_EYES = { l: [35, 32.5] as [number, number], r: [64.5, 32.5] as [number, number], ew: 12, eh: 8.6 };

function TypedAnswer({ text, reduced }: { text: string; reduced: boolean }) {
  const [count, setCount] = useState(reduced ? text.length : 0);
  useEffect(() => {
    if (reduced) { setCount(text.length); return; }
    setCount(0);
    const id = setInterval(() => setCount(n => {
      if (n >= text.length) clearInterval(id);
      return Math.min(n + 4, text.length);
    }), 35);
    return () => clearInterval(id);
  }, [text, reduced]);
  const visible = text.slice(0, count);
  return <p className="typed-answer">{visible.split(/(SSC|NID|Rakib Hasan|Md\. Rakibul Hasan|সম্ভাব্য|নমুনা|প্রমাণ|Review before submitting)/g).map((part, i) => i % 2 ? <strong key={i}>{part}</strong> : part)}{count < text.length && <span className="typing-caret" />}</p>;
}

/* ---------- Typing dots ---------- */
const Dots = () => (
  <span className="typing-dots" aria-label="typing"><i /><i /><i /></span>
);

/* ---------- Hero ---------- */
const heroTabs = [
  {
    bn: "নামের বানান মেলাও", en: "Match name spelling", ch: "পাসপোর্ট-আবেদন",
    q: ["@সেতু আমার পাসপোর্টের আবেদন বারবার আটকে যাচ্ছে কেন?", "@Setu why does my passport application keep getting stuck?"],
    a: ["নমুনা SSC সনদে 'Rakib Hasan', কিন্তু NID-তে 'Md. Rakibul Hasan'। সম্ভাব্য অমিল পাওয়া গেছে। মূল প্রমাণ মিলিয়ে SSC সংশোধনের পথ যাচাই করুন।", "The sample SSC says 'Rakib Hasan' but NID says 'Md. Rakibul Hasan'. This may be a mismatch. Review the original evidence before choosing a correction route."],
  },
  {
    bn: "জন্মতারিখের অমিল", en: "Birth-date mismatch", ch: "পরিবার-যাচাই",
    q: ["@সেতু আমার জন্মসনদটা একটু দেখে দাও তো।", "@Setu can you check my birth certificate?"],
    a: ["জন্মসনদে সাল ১৯৮২, কিন্তু মায়ের জন্ম ১৯৭৮ — মাত্র ৪ বছরের পার্থক্য অসম্ভব। সম্ভবত সাল ভুল টাইপ হয়েছে (২০০২?)।", "Birth year shows 1982 but your mother was born in 1978 — a 4-year gap is impossible. Likely a typo (2002?)."],
  },
  {
    bn: "সংশোধনের খরচ", en: "Correction cost", ch: "সংশোধন-পরামর্শ",
    q: ["@সেতু কোন নথি আগে ঠিক করলে কম খরচ হবে?", "@Setu which document should I fix first to save money?"],
    a: ["৩টা বিকল্প মিলিয়ে দেখেছি: SSC সংশোধনই সেরা — নমুনা খরচ কম, সময় ~৩০ দিন, আর ৩টা নথির অমিল একসাথে মিটবে।", "Compared 3 routes: correcting SSC is best — lower sample cost, ~30 days, fixes 3 mismatches at once."],
  },
  {
    bn: "নতুন আবেদন", en: "New application", ch: "আবেদন",
    q: ["@সেতু SSC সংশোধনের ফর্মটা পূরণ করে দাও।", "@Setu fill in the SSC correction form for me."],
    a: ["ফর্ম তৈরি ✅ নাম, রোল, বোর্ড আর প্রমাণপত্র যুক্ত করেছি। জমা দেওয়ার আগে একবার দেখে নেবেন?", "Form ready ✅ Name, roll, board and evidence attached. Review before submitting?"],
  },
];
const TAB_MS = 7000;

function HeroMockup({ t, en, ready }: { t: T; en: boolean; ready: boolean }) {
  const reduce = useReducedMotion();
  const [tab, setTab] = useState(0);
  const [stage, setStage] = useState(0); // 0 none,1 q,2 typing,3 answer
  useEffect(() => {
    if (!ready) { setStage(0); return; }
    if (reduce) { setStage(3); return; }
    setStage(0);
    const ts = [setTimeout(() => setStage(1), 400), setTimeout(() => setStage(2), 1500), setTimeout(() => setStage(3), 2200), setTimeout(() => setTab((x) => (x + 1) % heroTabs.length), TAB_MS)];
    return () => ts.forEach(clearTimeout);
  }, [tab, reduce, ready]);
  const cur = heroTabs[tab];
  const docs = [
    [t("জন্মসনদ", "Birth cert."), CreditCard, "ok"], [t("জাতীয় পরিচয়পত্র", "National ID"), Fingerprint, "ok"],
    [t("SSC সনদ", "SSC cert."), GraduationCap, "bad"], [t("HSC সনদ", "HSC cert."), BookOpen, "warn"], [t("পাসপোর্ট", "Passport"), Globe, "warn"],
  ] as const;
  return (
    <div className="mock-frame">
      <div className="mock-tabs" role="tablist">
        {heroTabs.map((x, i) => (
          <button key={i} role="tab" aria-selected={i === tab} className={i === tab ? "on" : ""} onClick={() => setTab(i)}>
            {i === tab && ready && !reduce && <motion.span key={tab} className="tab-progress" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: TAB_MS / 1000, ease: "linear" }} />}
            <span className="tab-label">{i === tab ? <LoaderCircle size={12} className="tab-loader" /> : <Circle size={10} />}{en ? x.en : x.bn}</span>
          </button>
        ))}
      </div>
      <div className="mock-app">
        <div className="mock-titlebar"><i /><i /><i /><span>{t("নথিসেতু · রাকিবের প্রোফাইল", "NothiSetu · Rakib's profile")}</span></div>
        <div className="mock-body">
          <aside className="mock-side">
            <div className="side-workspace"><b>{t("নথিসেতু", "NothiSetu")}</b><ChevronDown size={12} /><Settings size={13} /><SquarePen size={13} /></div>
            <div className="side-search"><Search size={12} />{t("খুঁজুন", "Search")}</div>
            <small>{t("আমার নথি", "My documents")}</small>
            {docs.map(([n, I, s]) => (
              <div key={n} className="side-doc"><I size={13} /><span>{n}</span><em className={`st-${s}`} /></div>
            ))}
            <small>{t("চ্যানেল", "Channels")}</small>
            {heroTabs.map((x, i) => <div key={x.ch} className={`side-ch ${i === tab ? "on" : ""}`}><Hash size={12} />{x.ch}</div>)}
          </aside>
          <div className="mock-chat">
            <div className="chat-head"><Hash size={16} /><span>{cur.ch}</span><div className="channel-tools"><span><Users size={13} /> ৩</span><Headphones size={15} /><MoreHorizontal size={17} /></div></div>
            <div className="chat-msgs" aria-live="polite">
              <AnimatePresence mode="popLayout">
                {stage >= 1 && (
                  <motion.div key={`q${tab}`} className="msg" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                    <span className="avatar user">র</span>
                    <div><b>{t("রাকিব", "Rakib")} <time>৯:৪১</time></b><p>{en ? cur.q[1] : cur.q[0]}</p></div>
                  </motion.div>
                )}
                {stage >= 2 && (
                  <motion.div key={`a${tab}`} className="msg" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                    <span className="avatar bot"><Image src="/mascot/head.webp" alt="" width={26} height={26} /></span>
                    <div><b>{t("সেতু", "Setu")} <span className="app-tag">AI</span> <time>৯:৪১</time></b>
                      {stage === 2 ? <Dots /> : <TypedAnswer key={`${tab}-${en}`} text={en ? cur.a[1] : cur.a[0]} reduced={!!reduce} />}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="composer">
              <div className="composer-tools"><Bold size={12} /><Italic size={12} /><Link2 size={12} /></div>
              <div className="composer-input">{t("সেতুকে লিখুন…", "Message Setu…")}</div>
              <div className="composer-tools"><Plus size={12} /><Paperclip size={12} /><Mic size={12} /><Send size={12} className="send" /></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AtlasHero({ t, en, onStart, revealed = true, ready = true }: { t: T; en: boolean; onStart: () => void; revealed?: boolean; ready?: boolean }) {
  const reduce = useReducedMotion();
  return (
    <section id="main-content" tabIndex={-1} className="ahero">
      <motion.div className="container ahero-copy" initial={{ opacity: 0, y: 24 }} animate={{ opacity: revealed ? 1 : 0, y: revealed ? 0 : 24 }} transition={{ duration: reduce ? 0 : 0.7, delay: reduce ? 0 : .12 }}>
        <h1>{t("আপনার সব নথি,", "All your documents,")}<br />{t("এক জায়গায় — নির্ভুল।", "one place — in sync.")}</h1>
        <p>{t("সেতু আপনার সব সরকারি নথি মিলিয়ে দেখে, ভুল আগেই ধরে, আর সবচেয়ে সহজ সংশোধনের পথ দেখায়।", "Setu cross-checks all your documents, catches mismatches early, and shows the easiest way to fix them.")}</p>
      </motion.div>
      <div className="ahero-stage">
        <motion.div id="hero-robot-target" className="ahero-bot" style={{ visibility: ready ? "visible" : "hidden" }}>
          <div className={reduce || !ready ? "" : "float"}>
            <LiveBot src="/mascot/hero.webp" w={433} h={800} eyes={HERO_EYES} antenna={[50.6, 2.3]} priority />
          </div>
        </motion.div>
        <motion.div className="ahero-mock" initial={{ opacity: 0, y: 40 }} animate={{ opacity: revealed ? 1 : 0, y: revealed ? 0 : 40 }} transition={{ duration: reduce ? 0 : .75, delay: reduce ? 0 : .35 }}>
          <HeroMockup t={t} en={en} ready={ready} />
        </motion.div>
      </div>
        <div className="ahero-actions ahero-bottom-actions">
          <button className="button" onClick={onStart}>{t("শুরু করুন", "Get started")} <ArrowRight size={15} /></button>
          <a className="button ghost" href="#how-it-works">{t("কীভাবে কাজ করে", "How it works")}</a>
        </div>

      <div className="container afeatures">
        {[
          [FolderOpen, t("সব নথি এক জায়গায়", "Every document, one place"), t("জন্মসনদ থেকে পাসপোর্ট — NID বা জন্মনিবন্ধন নম্বরে একটা প্রোফাইল।", "Birth certificate to passport — one profile by NID or birth registration.")],
          [ScanSearch, t("ভুল আগেই ধরা পড়ে", "Catch errors early"), t("আবেদনের আগেই সেতু সব নথি মিলিয়ে অমিল জানায়।", "Setu compares everything before you apply.")],
          [CircleCheck, t("সহজ সমাধান", "Easy fixes"), t("কোন নথি ঠিক করলে কম খরচে সব মিটবে, কারণসহ।", "Which fix solves the most for the least — with reasons.")],
        ].map(([I, h, p], i) => {
          const Icon = I as typeof FolderOpen;
          return (
            <motion.div key={i} className="afeature" initial={reduce ? false : { opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 * i }}>
              <Icon size={18} /><h3>{h as string}</h3><p>{p as string}</p>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

/* ---------- Connected ---------- */
const cloudIcons = [CreditCard, Fingerprint, GraduationCap, BookOpen, Globe, Car, Map, Baby, Landmark, HomeIcon, FileText, Stethoscope, Briefcase, Receipt, Vote, LoaderCircle, Circle, ChevronDown, Settings, Headphones, MoreHorizontal, SquarePen, ShieldCheck, Users, Search];
const colors = ["#174d3e", "#4876ba", "#d9534f", "#e3a21a", "#7b5cd6", "#1f9d8b", "#e2589b", "#2f6fdf"];
export function ConnectedSection({ t }: { t: T }) {
  const reduce = useReducedMotion();
  // positions on an arc cloud
  const pts = cloudIcons.map((_, i) => {
    const ring = i % 3, n = cloudIcons.length;
    const ang = Math.PI * (0.05 + 0.9 * (i / (n - 1)));
    const r = 38 + ring * 9;
    return { x: 50 - Math.cos(ang) * r, y: 62 - Math.sin(ang) * r * 1.05 };
  });
  return (
    <section className="aconnected container" id="features">
      <div className="ac-copy">
        <h2>{t("জীবনের সব নথি,", "Every document,")}<br />{t("একসাথে যুক্ত।", "connected.")}</h2>
        <p>{t("জন্মসনদ, NID, SSC, HSC, পাসপোর্ট, ড্রাইভিং লাইসেন্স, জমির দলিল — ", "Birth certificate, NID, SSC, HSC, passport, licence, land deed — ")}<span className="hl">{t("সব একসাথে মিলিয়ে দেখা হয়।", "all checked together.")}</span>{t(" একটা প্রশ্ন একাধিক নথিতে ছড়িয়ে থাকলেও উত্তর আসে একবারেই।", " A question spanning several documents comes back as one answer.")}</p>
      </div>
      <div className="ac-visual">
        <div className="ac-cloud" aria-hidden>
          {pts.map((p, i) => {
            const I = cloudIcons[i];
            const hi = i === 7;
            return (
              <motion.span key={i} className={`ac-icon ${hi ? "hi" : ""}`} style={{ left: `${p.x}%`, top: `${p.y}%`, color: colors[i % colors.length] }}
                initial={reduce ? false : { opacity: 0, scale: 0 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.04 * i, type: "spring" }}>
                <span className={reduce ? "" : "drift"} style={{ animationDelay: `${-i * 0.7}s` }}><I size={hi ? 20 : 14} /></span>
              </motion.span>
            );
          })}
        </div>
        <motion.div className="ac-bot" initial={reduce ? false : { opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <LiveBot src="/mascot/laptop.webp" w={515} h={800} eyes={{ l: [-50, 0], r: [-50, 0], ew: 0, eh: 0 }} antenna={[50.5, 2.5]} />
        </motion.div>
      </div>
    </section>
  );
}

/* ---------- Family carousel ---------- */
const threads = [
  { ch: "পরিবার-যাচাই", msgs: [
    ["সেতু", "রাকিবের SSC-তে মায়ের নাম 'Fatema Begum', NID-তে 'Mst. Fatema Khatun' — সম্ভাব্য অমিল।", "bot"],
    ["রাকিব", "মায়ের NID-তে কী আছে?", "u"],
    ["সেতু", "মায়ের নিজের NID-র সাথে 'Mst. Fatema Khatun' মিলে যায়। তাই SSC-টাই সংশোধন দরকার।", "bot"],
  ]},
  { ch: "সন্তানের-নথি", msgs: [
    ["নাসরিন", "আমার মেয়ের জন্মসনদ ঠিক আছে কি?", "u"],
    ["সেতু", "জন্মসনদে বাবার নাম আপনার স্বামীর NID-র সাথে মিলছে ✅", "bot"],
    ["সেতু", "তবে মায়ের নামের ইংরেজি বানান আলাদা — স্কুলে ভর্তির আগে ঠিক করে নিন।", "bot"],
  ]},
  { ch: "জন্মতারিখ", msgs: [
    ["সেতু", "সন্তানের জন্ম ১৯৮২, মায়ের ১৯৭৮ — এটা অসম্ভব পার্থক্য।", "bot"],
    ["করিম", "তাহলে কোনটা ভুল?", "u"],
    ["সেতু", "SSC আর NID দুটোতেই ২০০২ আছে, তাই জন্মসনদের সালটাই সম্ভবত ভুল।", "bot"],
  ]},
];
export function FamilySection({ t }: { t: T }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.4 });
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (reduce) { setShown(3); return; }
    if (!inView) return;
    setShown(0);
    const ts = [0, 1, 2].map((k) => setTimeout(() => setShown(k + 1), 500 + k * 1100));
    ts.push(setTimeout(() => setI((x) => (x + 1) % threads.length), 6500));
    return () => ts.forEach(clearTimeout);
  }, [i, inView, reduce]);
  const go = (d: number) => setI((x) => (x + d + threads.length) % threads.length);
  const cur = threads[i];
  return (
    <section className="afamily container" id="family" ref={ref}>
      <div className="af-visual">
        <div className="deck">
          {[2, 1].map((k) => (
            <div key={k} className="deck-back" style={{ transform: `translateY(${-k * 14}px) scale(${1 - k * 0.04})` }}>
              <Hash size={11} />{threads[(i + k) % threads.length].ch}
            </div>
          ))}
          <AnimatePresence mode="wait">
            <motion.div key={i} className="deck-card" initial={reduce ? false : { opacity: 0, y: 20, rotate: -1 }} animate={{ opacity: 1, y: 0, rotate: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4 }}>
              <div className="deck-head"><Hash size={12} />{cur.ch}</div>
              {cur.msgs.slice(0, shown).map(([who, txt, k], j) => (
                <motion.div key={j} className="msg" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                  {k === "bot" ? <span className="avatar bot"><Image src="/mascot/head.webp" alt="" width={26} height={26} /></span> : <span className="avatar user">{who[0]}</span>}
                  <div><b>{who}{k === "bot" && <span className="app-tag">AI</span>}</b><p>{txt}</p></div>
                </motion.div>
              ))}
              {shown < 3 && !reduce && <div className="msg"><span className="avatar ghost" /><Dots /></div>}
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="deck-nav">
          <button aria-label="Previous" onClick={() => go(-1)}><ChevronLeft size={14} /></button>
          <span>{threads.map((_, k) => <i key={k} className={k === i ? "on" : ""} />)}</span>
          <button aria-label="Next" onClick={() => go(1)}><ChevronRight size={14} /></button>
        </div>
      </div>
      <div className="af-copy">
        <h2>{t("পরিবারের নথি দিয়েই", "Family records,")}<br />{t("অমিল যাচাই।", "cross-checked.")}</h2>
        <p>{t("মা-বাবা আর সন্তানের নথির সম্পর্ক মিলিয়ে সেতু ", "By linking parent and child records, Setu ")}<span className="hl">{t("সম্ভাব্য অমিল ধরিয়ে দেয়", "flags likely mismatches")}</span>{t("। এই পারিবারিক তথ্য কোনো মানুষ দেখতে পারে না, ", ". No person can browse this family data — ")}<span className="hl">{t("শুধু যাচাইয়ে ব্যবহার হয়", "it is only used for checks")}</span>{t("। চূড়ান্ত সিদ্ধান্ত সবসময় কর্তৃপক্ষের।", ". Final decisions always rest with the authority.")}</p>
      </div>
    </section>
  );
}

/* ---------- Learning ---------- */
const chips = [
  ["নাম", "'Rakib' = 'Md. Rakibul Hasan'"],
  ["মায়ের নাম", "NID অনুযায়ী: Mst. Fatema Khatun"],
  ["অগ্রাধিকার", "আগে SSC, তারপর পাসপোর্ট"],
  ["জন্মসাল", "২০০২ — ৩টা নথিতে মিল"],
];
export function LearningSection({ t }: { t: T }) {
  const reduce = useReducedMotion();
  const [k, setK] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setK((x) => x + 1), 2200);
    return () => clearInterval(id);
  }, [reduce]);
  const visible = [0, 1, 2].map((j) => chips[(k + j) % chips.length]);
  return (
    <section className="alearn container" id="advisor">
      <div className="al-copy">
        <h2>{t("প্রতিটা পরামর্শের", "A reason behind")}<br />{t("পেছনে কারণ।", "every suggestion.")}</h2>
        <p>{t("সেতু আন্দাজে কিছু বলে না। ", "Setu never guesses. ")}<span className="hl">{t("কোন নথির কোন তথ্য মিলছে না", "Which field mismatches in which document")}</span>{t(" আর ", " and ")}<span className="hl">{t("কেন এই সমাধান", "why this fix")}</span>{t(" — সব স্পষ্ট করে দেখায়। একবার ঠিক করলে সেটা মনে রাখে। (খরচ ও সময় নমুনা মাত্র।)", " — all shown clearly. Correct it once and it remembers. (Costs and times are samples.)")}</p>
      </div>
      <div className="al-visual">
        <div className="al-head">
          <LiveBot src="/mascot/head.webp" w={603} h={800} eyes={{ l: [33.7, 48.9], r: [66.3, 48.9], ew: 10.6, eh: 11 }} antenna={[50.5, 4]} />
        </div>
        <div className="al-chips">
          <AnimatePresence mode="popLayout" initial={false}>
            {visible.map(([a, b], j) => (
              <motion.div key={`${k + j}`} layout className="al-chip" style={{ opacity: 1 - j * 0.28 }}
                initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1 - j * 0.28, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.5 }}>
                <span>{a}</span><b>{b}</b>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
