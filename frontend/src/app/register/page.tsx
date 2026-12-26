"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { useLanguage } from "@/lib/i18n/language-provider";
import { normalizeDigits } from "@/lib/mock-store";
import { usePortal } from "@/lib/portal-context";

export default function RegisterPage() {
  const router = useRouter();
  const { locale } = useLanguage();
  const { db, setChallenge } = usePortal();
  const isBn = locale === "bn";

  const [idType, setIdType] = useState<"nid" | "brn">("nid");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const normalized = normalizeDigits(identifier);
    if (!normalized) {
      setError(isBn ? "NID বা BRN নম্বর লিখুন।" : "Please enter your NID or BRN.");
      return;
    }
    if (password.length < 8) {
      setError(
        isBn
          ? "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।"
          : "Password must be at least 8 characters.",
      );
      return;
    }
    if (password !== confirm) {
      setError(isBn ? "পাসওয়ার্ড দুটি মেলেনি।" : "Passwords do not match.");
      return;
    }

    // Check duplicate or NID-cannot-bypass-with-BRN rule
    const existing = db.citizens.find(
      (c) => c.nid === normalized || c.brn === normalized,
    );
    if (existing) {
      if (idType === "brn" && existing.nid) {
        setError(
          isBn
            ? "এই নাগরিকের NID বিদ্যমান; BRN দিয়ে বাইপাস করা যাবে না। NID ব্যবহার করুন।"
            : "This citizen already has an NID; BRN bypass is not allowed.",
        );
        return;
      }
      setError(
        isBn
          ? "এই পরিচয় নম্বরে ইতোমধ্যে অ্যাকাউন্ট রয়েছে (এক নাগরিক এক অ্যাকাউন্ট)।"
          : "An account already exists for this identifier (one citizen, one account).",
      );
      return;
    }

    setChallenge({
      type: "register",
      identifierType: idType,
      identifier: normalized,
      passwordDraft: password,
    });
    router.push("/register/phone");
  };

  return (
    <section className="py-12 sm:py-16">
      <div className="nx-container max-w-lg">
        <div className="rounded-[var(--radius-panel)] border border-line bg-paper p-6 sm:p-8 shadow-sm">
          <p className="inline-flex rounded-full bg-warn-soft px-3 py-1 text-xs font-semibold text-warn">
            {isBn ? "নাগরিক নিবন্ধন · ধাপ ১/৩" : "Citizen Registration · Step 1/3"}
          </p>
          <h1 className="mt-3 text-2xl font-bold text-ink">
            {isBn ? "নাগরিক অ্যাকাউন্ট নিবন্ধন" : "Citizen Account Registration"}
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            {isBn
              ? "NID থাকলে NID ব্যবহার করুন; কেবল NID না থাকলে BRN দিয়ে নিবন্ধন করুন। বাংলা ও ইংরেজি অঙ্ক গ্রহণযোগ্য।"
              : "Use NID if you have one; use BRN only if you do not have an NID. Bangla and English digits are normalized."}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <fieldset>
              <legend className="text-xs font-semibold text-ink mb-2">
                {isBn ? "পরিচয়ের ধরন *" : "Identifier Type *"}
              </legend>
              <div className="grid grid-cols-2 gap-2">
                {(["nid", "brn"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setIdType(t)}
                    className={`rounded-xl border px-3 py-2 text-sm font-semibold transition-colors ${
                      idType === t
                        ? "border-brand bg-brand text-white"
                        : "border-line-strong bg-cream text-ink hover:bg-brand-soft"
                    }`}
                  >
                    {t === "nid"
                      ? isBn
                        ? "জাতীয় পরিচয়পত্র (NID)"
                        : "National ID (NID)"
                      : isBn
                        ? "জন্মনিবন্ধন (BRN)"
                        : "Birth Reg (BRN)"}
                  </button>
                ))}
              </div>
            </fieldset>

            <div>
              <label htmlFor="reg-id" className="block text-xs font-semibold text-ink">
                {idType === "nid"
                  ? isBn
                    ? "NID নম্বর *"
                    : "NID Number *"
                  : isBn
                    ? "জন্মনিবন্ধন (BRN) নম্বর *"
                    : "BRN Number *"}
              </label>
              <input
                id="reg-id"
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={idType === "nid" ? "1998100200555" : "20101234567890055"}
                className="mt-1 w-full rounded-xl border border-line-strong bg-cream px-3.5 py-2.5 text-sm text-ink"
              />
            </div>

            <div>
              <label htmlFor="reg-pwd" className="block text-xs font-semibold text-ink">
                {isBn ? "পাসওয়ার্ড *" : "Password *"}
              </label>
              <div className="relative mt-1">
                <input
                  id="reg-pwd"
                  type={showPwd ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-line-strong bg-cream px-3.5 py-2.5 pr-16 text-sm text-ink"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-brand"
                >
                  {showPwd ? (isBn ? "লুকান" : "Hide") : isBn ? "দেখুন" : "Show"}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="reg-confirm" className="block text-xs font-semibold text-ink">
                {isBn ? "পাসওয়ার্ড নিশ্চিত করুন *" : "Confirm Password *"}
              </label>
              <input
                id="reg-confirm"
                type={showPwd ? "text" : "password"}
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="mt-1 w-full rounded-xl border border-line-strong bg-cream px-3.5 py-2.5 text-sm text-ink"
              />
            </div>

            {error && (
              <p role="alert" className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-xs font-semibold text-danger">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-full bg-brand py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
            >
              {isBn ? "পরবর্তী: মোবাইল নম্বর যাচাই" : "Next: Verify Mobile Number"}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-muted">
            {isBn ? "ইতোমধ্যে অ্যাকাউন্ট আছে?" : "Already have an account?"}{" "}
            <Link href="/login" className="font-semibold text-brand hover:underline">
              {isBn ? "লগইন করুন" : "Login"}
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
