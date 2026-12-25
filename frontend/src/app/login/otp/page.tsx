"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { API_MODE, ApiError, nothiSetuApi } from "@/lib/api/client";
import { useLanguage } from "@/lib/i18n/language-provider";
import { normalizeDigits } from "@/lib/mock-store";
import { usePortal } from "@/lib/portal-context";

export default function LoginOtpPage() {
  const router = useRouter();
  const { locale } = useLanguage();
  const { db, challenge, setChallenge, setSession } = usePortal();
  const isBn = locale === "bn";

  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const citizen = db.citizens.find((c) => c.citizenId === challenge?.citizenId);

  if (!challenge || challenge.type !== "login" || (API_MODE === "mock" && !citizen)) {
    return (
      <section className="py-16 text-center">
        <p className="text-sm text-muted">
          {isBn ? "OTP সেশন পাওয়া যায়নি।" : "OTP session not found."}
        </p>
        <Link href="/login" className="mt-4 inline-flex rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white">
          {isBn ? "লগইনে ফিরুন" : "Back to Login"}
        </Link>
      </section>
    );
  }

  const handleResend = () => {
    setError("");
    setChallenge({
      ...challenge,
      otpCode: "654321",
      otpExpiresAt: Date.now() + 180_000,
      otpUsed: false,
    });
    setInfo(isBn ? "নতুন ডেমো OTP পাঠানো হয়েছে (654321)।" : "New demo OTP sent (654321).");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const code = normalizeDigits(otp);
    if (API_MODE === "live") {
      try {
        const res = await nothiSetuApi.loginVerifyOtp({
          flowId: challenge.flowId || "",
          otp: code,
        });
        setChallenge(null);
        setSession({
          role: "citizen",
          userId: res.citizenId,
          sessionToken: res.sessionToken,
          nameBn: res.citizenId,
          nameEn: res.citizenId,
          consentRequired: res.consentRequired,
        });
        router.push(res.consentRequired ? "/consent" : "/dashboard");
      } catch (err) {
        setError(
          err instanceof ApiError
            ? isBn
              ? `OTP যাচাই ব্যর্থ (${err.code})।`
              : `OTP verification failed (${err.code}).`
            : isBn
              ? "লাইভ সার্ভার ত্রুটি।"
              : "Live API error.",
        );
      }
      return;
    }
    if (challenge.otpUsed) {
      setError(isBn ? "এই OTP ইতোমধ্যে ব্যবহৃত হয়েছে।" : "OTP already used.");
      return;
    }
    if (challenge.otpExpiresAt && Date.now() > challenge.otpExpiresAt) {
      setError(isBn ? "OTP-এর মেয়াদ শেষ হয়েছে।" : "OTP expired.");
      return;
    }
    if (code !== challenge.otpCode) {
      setError(isBn ? "ভুল OTP কোড।" : "Invalid OTP code.");
      return;
    }

    if (!citizen) return;
    setChallenge({ ...challenge, otpUsed: true });
    setSession({
      role: "citizen",
      userId: citizen.citizenId,
      nameBn: citizen.nameBn,
      nameEn: citizen.nameEn,
      consentRequired: !citizen.consentAccepted,
    });

    if (!citizen.consentAccepted) {
      router.push("/consent");
    } else {
      router.push("/dashboard");
    }
  };

  return (
    <section className="py-12 sm:py-16">
      <div className="nx-container max-w-lg">
        <div className="rounded-[var(--radius-panel)] border border-line bg-paper p-6 sm:p-8 shadow-sm">
          <p className="inline-flex rounded-full bg-warn-soft px-3 py-1 text-xs font-semibold text-warn">
            {isBn ? "ধাপ ৩/৩ · লগইন OTP (Mock Inbox: 654321)" : "Step 3/3 · Login OTP (Mock Inbox: 654321)"}
          </p>
          <h1 className="mt-3 text-2xl font-bold text-ink">
            {isBn ? "লগইন OTP যাচাই" : "Login OTP Verification"}
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            {isBn
              ? `${citizen?.maskedMobile ?? challenge.maskedPhone} নম্বরে পাঠানো ৬ অঙ্কের কোড লিখুন।`
              : `Enter the 6-digit code sent to ${citizen?.maskedMobile ?? challenge.maskedPhone}.`}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <input
              aria-label="OTP"
              type="text"
              inputMode="numeric"
              required
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="654321"
              className="w-full rounded-xl border border-line-strong bg-cream px-3.5 py-2.5 text-center text-base tracking-widest text-ink"
            />

            {info && <p className="text-xs font-semibold text-brand">{info}</p>}
            {error && (
              <p role="alert" className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-xs font-semibold text-danger">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-full bg-brand py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
            >
              {isBn ? "যাচাই ও প্রবেশ করুন" : "Verify & Sign In"}
            </button>

            <button
              type="button"
              onClick={handleResend}
              className="w-full rounded-full border border-line-strong py-2 text-xs font-semibold text-ink hover:bg-brand-soft"
            >
              {isBn ? "OTP পুনরায় পাঠান" : "Resend OTP"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
