"use client";
import Link from "next/link";
import { useState, useEffect, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Globe,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { IDType } from "../lib/demo-auth";
export function useLanguage() {
  const [en, setEn] = useState(false);
  useEffect(() => {
    const sync = () => {
      try {
        setEn(localStorage.getItem("nothisetu:language") === "en");
      } catch {}
    };
    sync();
    window.addEventListener("nothisetu:language", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("nothisetu:language", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  useEffect(() => {
    document.documentElement.lang = en ? "en" : "bn";
  }, [en]);
  const toggle = () => {
    setEn((v) => {
      try {
        localStorage.setItem("nothisetu:language", v ? "bn" : "en");
      } catch {}
      return !v;
    });
    setTimeout(() => window.dispatchEvent(new Event("nothisetu:language")), 0);
  };
  return {
    en,
    toggle,
    t: (bn: string, english: string) => (en ? english : bn),
  };
}
export function DemoBrand() {
  return (
    <Link className="brand" href="/" aria-label="নথিসেতু home">
      <span className="brand-symbol">
        <svg viewBox="0 0 40 40" fill="none">
          <path
            d="M7 29V18a13 13 0 0 1 26 0v11M14 29V18a6 6 0 0 1 12 0v11M4 30h32"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>
      </span>
      নথিসেতু<span className="brand-dot">.</span>
    </Link>
  );
}
export function LanguageButton({
  en,
  toggle,
}: {
  en: boolean;
  toggle: () => void;
}) {
  return (
    <button
      type="button"
      className="ns-language"
      onClick={toggle}
      aria-label={en ? "বাংলায় দেখুন" : "Switch to English"}
    >
      <Globe size={16} />
      {en ? "বাংলা" : "EN"}
    </button>
  );
}
export function Setu({
  tip,
  pose = "wave",
  compact = false,
}: {
  tip: string;
  pose?: string;
  compact?: boolean;
}) {
  const reduce = useReducedMotion();
  return (
    <div className={`ns-setu ${compact ? "compact" : ""}`}>
      <motion.img
        src={`/mascot/${pose}.webp`}
        alt="সেতু — NothiSetu assistant"
        animate={reduce ? {} : { y: [0, -9, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.p
        key={tip}
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="ns-bubble"
      >
        <Sparkles size={16} />
        {tip}
      </motion.p>
    </div>
  );
}
export function DemoNotice({ en }: { en: boolean }) {
  return (
    <div className="ns-notice">
      <ShieldCheck size={17} />
      <span>
        {en
          ? "Prototype only. Use fictional details & a new test password. Data stays in this browser; no real SMS or identity verification. Not production authentication."
          : "শুধু প্রোটোটাইপ। কাল্পনিক নম্বর ও নতুন পরীক্ষামূলক পাসওয়ার্ড দিন। তথ্য এই ব্রাউজারেই থাকে; আসল SMS বা পরিচয় যাচাই হয় না। এটি প্রোডাকশন লগইন নয়।"}
      </span>
    </div>
  );
}
export function AuthShell({
  children,
  en,
  toggle,
  tip,
  login = false,
}: {
  children: ReactNode;
  en: boolean;
  toggle: () => void;
  tip: string;
  login?: boolean;
}) {
  return (
    <div className={`ns-app ns-auth ${en ? "english" : ""}`}>
      <header className="ns-auth-header">
        <DemoBrand />
        <LanguageButton en={en} toggle={toggle} />
      </header>
      <main className="ns-auth-layout">
        <section className="ns-auth-story">
          <span className="ns-kicker">
            <span />{" "}
            {en
              ? "ONE IDENTITY. ENDLESS POSSIBILITIES."
              : "এক পরিচয়। অগণিত সম্ভাবনা।"}
          </span>
          <h1>
            {en ? "A simpler bridge to" : "নির্ভুল নথি থেকে"}
            <br />
            <em>{en ? "a clearer tomorrow." : "নিশ্চিন্ত আগামী।"}</em>
          </h1>
          <p>
            {en
              ? "Your documents, connected. Your next step, clearer. And Setu, right by your side."
              : "আপনার সব নথি এক সুতোয়। প্রতিটি পদক্ষেপ আরও সহজ। আর পাশে, আপনার সহকারী সেতু।"}
          </p>
          <Setu tip={tip} pose={login ? "laptop" : "wave"} />
          <div className="ns-story-chips">
            <span>✦ {en ? "Document clarity" : "নথির স্বচ্ছতা"}</span>
            <span>✦ {en ? "You stay in control" : "নিয়ন্ত্রণ আপনার"}</span>
          </div>
        </section>
        <section className="ns-auth-form-side">
          <Link href="/" className="ns-back">
            <ArrowLeft size={15} />
            {en ? "Back to home" : "হোম পেইজে ফিরুন"}
          </Link>
          <div className="ns-auth-card">{children}</div>
          <DemoNotice en={en} />
        </section>
      </main>
      <footer className="ns-auth-footer">
        © 2026 নথিসেতু ·{" "}
        {en
          ? "Independent Civic AI prototype · Not a government service"
          : "স্বাধীন Civic AI প্রোটোটাইপ · সরকারি সেবা নয়"}
      </footer>
    </div>
  );
}
export function IDSelect({
  type,
  setType,
  en,
}: {
  type: IDType;
  setType: (type: IDType) => void;
  en: boolean;
}) {
  return (
    <div
      className="ns-segment"
      role="group"
      aria-label={en ? "Identity type" : "পরিচয়ের ধরন"}
    >
      {(["birth", "nid"] as IDType[]).map((v) => (
        <button
          key={v}
          type="button"
          onClick={() => setType(v)}
          aria-pressed={type === v}
          className={type === v ? "selected" : ""}
        >
          {v === "birth"
            ? en
              ? "Birth registration"
              : "জন্মনিবন্ধন"
            : en
              ? "National ID (NID)"
              : "এনআইডি (NID)"}
        </button>
      ))}
    </div>
  );
}
export function PasswordInput({
  label,
  value,
  onChange,
  id,
  en,
  confirm = false,
}: {
  label: string;
  value: string;
  onChange: (s: string) => void;
  id: string;
  en: boolean;
  confirm?: boolean;
}) {
  const [show, setShow] = useState(false);
  return (
    <label className="ns-field" htmlFor={id}>
      <span>{label}</span>
      <div className="ns-password">
        <input
          id={id}
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={
            confirm
              ? "new-password"
              : id === "login-password"
                ? "current-password"
                : "new-password"
          }
          maxLength={128}
          required
          placeholder="••••••••"
        />
        <button
          type="button"
          aria-label={
            show
              ? en
                ? "Hide password"
                : "পাসওয়ার্ড লুকান"
              : en
                ? "Show password"
                : "পাসওয়ার্ড দেখুন"
          }
          aria-pressed={show}
          onClick={() => setShow(!show)}
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </label>
  );
}
