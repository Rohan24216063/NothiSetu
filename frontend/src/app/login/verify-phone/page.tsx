"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { API_MODE, ApiError, nothiSetuApi } from "@/lib/api/client";
import { useLanguage } from "@/lib/i18n/language-provider";
import { nextOtpExpiry, normalizeDigits } from "@/lib/mock-store";
import { usePortal } from "@/lib/portal-context";

export default function LoginVerifyPhonePage() {
  const router = useRouter();
  const { locale } = useLanguage();
  const { db, challenge, setChallenge } = usePortal();
  const isBn = locale === "bn";

  const [middleSeven, setMiddleSeven] = useState("");
  const [error, setError] = useState("");

  const citizen = db.citizens.find((c) => c.citizenId === challenge?.citizenId);

  if (!challenge || challenge.type !== "login" || (API_MODE === "mock" && !citizen)) {
    return (
      <section className="py-16 text-center">
        <p className="text-sm text-muted">
          {isBn ? "লগইন চ্যালেঞ্জ পাওয়া যায়নি।" : "Login challenge not found."}
        </p>
        <Link href="/login" className="mt-4 inline-flex rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white">
          {isBn ? "লগইনে ফিরুন" : "Back to Login"}
        </Link>
      </section>
    );
  }

  const lastTwo = citizen ? citizen.verifiedMobile.slice(-2) : (challenge.maskedPhone?.slice(-2) ?? "00");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const norm = normalizeDigits(middleSeven);
    if (API_MODE === "live") {
      try {
        const res = await nothiSetuApi.loginVerifyPhone({
          flowId: challenge.flowId || "",
          middleSeven: norm,
        });
        setChallenge({
          ...challenge,
          flowId: res.flowId,
          maskedPhone: res.maskedMobile,
          demoOtpHint: res.demoOtpHint,
        });
        router.push("/login/otp");
      } catch (err) {
        setError(
          err instanceof ApiError && err.status === 401
            ? isBn
              ? "মোবাইল নম্বরের মাঝের ৭ অঙ্ক সঠিক নয়।"
              : "Middle 7 digits of verified mobile do not match."
            : isBn
              ? "লাইভ সার্ভার ত্রুটি।"
              : "Live API error.",
        );
      }
      return;
    }
    const expected = citizen!.verifiedMobile.slice(2, 9);
    if (norm.length !== 7 || norm !== expected) {
      setError(
        isBn
          ? "মোবাইল নম্বরের মাঝের ৭ অঙ্ক সঠিক নয়।"
          : "Middle 7 digits of verified mobile do not match.",
      );
      return;
    }

    if (!citizen) return;
    setChallenge({
      ...challenge,
      selectedPhone: citizen.verifiedMobile,
      otpCode: "654321",
      otpExpiresAt: nextOtpExpiry(),
      otpUsed: false,
      attempts: 0,
    });
    router.push("/login/otp");
  };

  return (
    <section className="py-12 sm:py-16">
      <div className="nx-container max-w-lg">
        <div className="rounded-[var(--radius-panel)] border border-line bg-paper p-6 sm:p-8 shadow-sm">
          <p className="inline-flex rounded-full bg-warn-soft px-3 py-1 text-xs font-semibold text-warn">
            {isBn ? "ধাপ ২/৩ · মাস্কড মোবাইল যাচাই" : "Step 2/3 · Masked Mobile Verification"}
          </p>
          <h1 className="mt-3 text-2xl font-bold text-ink">
            {isBn ? "যাচাইকৃত মোবাইলের মাঝের ৭ অঙ্ক লিখুন" : "Enter Middle 7 Digits of Verified Mobile"}
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            {isBn
              ? `আপনার অ্যাকাউন্টের যাচাইকৃত নম্বর: ${citizen?.maskedMobile ?? challenge.maskedPhone}`
              : `Your account's verified mobile: ${citizen?.maskedMobile ?? challenge.maskedPhone}`}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="flex items-center gap-2">
              <span className="rounded-xl border border-line bg-cream px-3 py-2.5 text-sm font-bold text-ink">
                01
              </span>
              <input
                aria-label={isBn ? "মাঝের ৭ অঙ্ক" : "Middle 7 digits"}
                type="text"
                inputMode="numeric"
                maxLength={7}
                required
                value={middleSeven}
                onChange={(e) => setMiddleSeven(e.target.value)}
                placeholder="7110000"
                className="flex-1 rounded-xl border border-line-strong bg-cream px-3.5 py-2.5 text-center text-sm font-semibold tracking-widest text-ink"
              />
              <span className="rounded-xl border border-line bg-cream px-3 py-2.5 text-sm font-bold text-ink">
                {lastTwo}
              </span>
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
              {isBn ? "যাচাই করে OTP পাঠান" : "Verify & Send OTP"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
