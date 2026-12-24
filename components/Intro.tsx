"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { motion } from "framer-motion";
import { BookOpen, CreditCard, FileText, Globe, GraduationCap, ArrowRight } from "lucide-react";

export type IntroPhase = "checking" | "playing" | "landing" | "done";
const STORAGE_KEY = "nothisetu:intro:seen:v1";
const EASE = [0.22, 1, 0.36, 1] as const;

export function SetuIntro({ en, phase, setPhase }: {
  en: boolean; phase: IntroPhase; setPhase: (phase: IntroPhase) => void;
}) {
  const [target, setTarget] = useState<{ left: number; top: number; width: number; clip: number } | null>(null);
  const [start, setStart] = useState<{ left: number; top: number; width: number } | null>(null);
  const skip = useRef<HTMLButtonElement>(null);
  const completed = useRef(false);
  const finish = useCallback(() => {
    completed.current = true;
    try { localStorage.setItem(STORAGE_KEY, "1"); } catch { /* Storage can be disabled. */ }
    setPhase("done");
  }, [setPhase]);

  // The same overlay is present in the server HTML and first client render.
  // Storage and media preferences are only read after hydration, before paint.
  useLayoutEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = false;
    try { seen = localStorage.getItem(STORAGE_KEY) === "1"; } catch { /* Once per visit if unavailable. */ }
    const forced = new URLSearchParams(location.search).get("intro") === "1";
    if (reduced || (seen && !forced)) { finish(); return; }
    completed.current = false;
    const width = Math.min(290, innerWidth * .56, innerHeight * .39);
    setStart({ left: (innerWidth - width) / 2, top: innerHeight * .46 - width * 800 / 433 / 2, width });
    let cancelled = false;
    const image = new window.Image();
    image.src = "/mascot/intro-body.webp";
    // Avoid playing the sequence before the mascot is available, with a bounded wait.
    Promise.race([
      Promise.all([image.decode().catch(() => {}), document.fonts.ready]),
      new Promise(resolve => setTimeout(resolve, 700)),
    ]).then(() => { if (!cancelled) setPhase("playing"); });
    return () => { cancelled = true; };
  }, [finish, setPhase]);

  useEffect(() => {
    if (phase !== "playing") return;
    skip.current?.focus({ preventScroll: true });
    const timer = setTimeout(() => {
      const rect = document.getElementById("hero-robot-target")?.getBoundingClientRect();
      if (rect) {
        const windowRect = document.querySelector(".ahero-mock")?.getBoundingClientRect();
        setTarget({ left: rect.left, top: rect.top, width: rect.width, clip: windowRect ? Math.max(0, (rect.bottom - (windowRect.top - 40)) / rect.height * 100) : 24.6 });
      }
      setPhase("landing");
    }, 2800);
    return () => clearTimeout(timer);
  }, [phase, setPhase]);
  useEffect(() => {
    if (phase !== "landing") return;
    const timer = setTimeout(finish, 850);
    return () => clearTimeout(timer);
  }, [phase, finish]);
  useEffect(() => {
    if (phase === "done") return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") finish();
      if (event.key === "Tab") { event.preventDefault(); skip.current?.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      if (completed.current && document.activeElement === skip.current) document.getElementById("main-content")?.focus({ preventScroll: true });
    };
  }, [phase, finish]);

  if (phase === "done") return null;
  const landing = phase === "landing";
  const docs = [
    [en ? "Birth certificate" : "জন্মসনদ", FileText, "-42vw", "-25vh", -18],
    ["NID", CreditCard, "40vw", "-30vh", 16],
    ["SSC", GraduationCap, "-45vw", "12vh", -12],
    ["HSC", BookOpen, "44vw", "18vh", 20],
    [en ? "Passport" : "পাসপোর্ট", Globe, "-8vw", "-65vh", 8],
  ] as const;
  return (
    <div className={`setu-intro ${phase}`} role="dialog" aria-modal="true" aria-label={en ? "Meet Setu — introduction" : "সেতুর সাথে পরিচয়"}>
      <motion.div className="intro-dark" initial={false} animate={{ opacity: landing ? 0 : 1 }} transition={{ duration: .75 }} />
      <div className="intro-atmosphere" aria-hidden="true"><i /><i /><i /></div>
      <button ref={skip} className="intro-skip" onClick={finish}>{en ? "Skip intro" : "এড়িয়ে যান"}<ArrowRight size={15} /></button>
      <motion.div className="intro-robot" initial={false}
        animate={landing && target ? { left: target.left, top: target.top, width: target.width, x: 0, y: 0, clipPath: `inset(0% 0% ${target.clip}% 0%)` } : start ? { ...start, x: 0, y: 0, clipPath: "inset(-100% -150% -100% -150%)" } : { left: "50%", top: "46%", width: "min(290px, 56vw, 39svh)", x: "-50%", y: "-50%" }}
        transition={{ duration: landing ? .85 : 0, ease: EASE }}>
        <div className="intro-robot-art" aria-hidden="true">
          {/* Two cutout layers of the original mascot let its real arm wave. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="intro-body" src="/mascot/intro-body.webp" width="433" height="800" alt="" fetchPriority="high" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="intro-arm" src="/mascot/intro-arm.webp" width="433" height="800" alt="" fetchPriority="high" />
          <span className="intro-eye-cover left" /><span className="intro-eye-cover right" />
          <span className="intro-eye left" /><span className="intro-eye right" />
          <span className="intro-antenna-cover" /><span className="intro-antenna" />
          <div className="intro-chest"><svg viewBox="0 0 40 48" fill="none"><path d="M7 2h19l9 9v33H7z" fill="#0e6b50" /><path d="M11 32h20M13 34V22m16 12V22M13 24q8 12 16 0M21 21v14" stroke="#d2ffed" strokeWidth="1.7" strokeLinecap="round" /></svg></div>
          <span className="intro-merge-ring" />
          {docs.map(([label, Icon, dx, dy, rotate], index) => (
            <div key={label} className="intro-document" style={{ "--dx": dx, "--dy": dy, "--tilt": `${rotate}deg`, "--delay": `${1.1 + index * .08}s` } as CSSProperties}>
              <Icon size={24} /><strong>{label}</strong><span /><span />
            </div>
          ))}
        </div>
        <div className="intro-hello">{en ? "Hello! I’m Setu" : "হ্যালো! আমি সেতু"}<span>✦</span></div>
      </motion.div>
      <div className="intro-wordmark"><span>{en ? "NothiSetu" : "নথিসেতু"}<b>.</b></span><small>{en ? "Every document. One connection." : "সব নথি, এক সেতুতে।"}</small></div>
      <div className="intro-caption" aria-live="polite">{en ? "A little clarity is waking up." : "নির্ভুল আগামী, শুরু হোক সেতুর সাথে।"}<span /></div>
    </div>
  );
}
