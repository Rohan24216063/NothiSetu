"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { useLanguage } from "@/lib/i18n/language-provider";
import { maskId, maskMobile, normalizeDigits } from "@/lib/mock-store";
import { usePortal } from "@/lib/portal-context";

export default function RegisterOtpPage() {
  const router = useRouter();
  const { locale } = useLanguage();
  const { challenge, setChallenge, updateDb } = usePortal();
  const isBn = locale === "bn";

  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  if (!challenge || challenge.type !== "register" || !challenge.selectedPhone) {
    return (
      <section className="py-16 text-center">
        <p className="text-sm text-muted">
          {isBn ? "OTP সেশন পাওয়া যায়নি।" : "OTP session not found."}
        </p>
        <Link href="/register" className="mt-4 inline-flex rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white">
          {isBn ? "নিবন্ধনে ফিরুন" : "Back to Register"}
        </Link>
      </section>
    );
  }

  const handleResend = () => {
    setError("");
    setChallenge({
      ...challenge,
      otpCode: "123456",
      otpExpiresAt: Date.now() + 180_000,
      otpUsed: false,
    });
    setInfo(isBn ? "নতুন ডেমো OTP পাঠানো হয়েছে (123456)।" : "New demo OTP sent (123456).");
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const code = normalizeDigits(otp);
    if (challenge.otpUsed) {
      setError(isBn ? "এই OTP ইতোমধ্যে ব্যবহৃত হয়েছে।" : "This OTP has already been used.");
      return;
    }
    if (challenge.otpExpiresAt && Date.now() > challenge.otpExpiresAt) {
      setError(isBn ? "OTP-এর মেয়াদ শেষ হয়েছে। আবার পাঠান।" : "OTP expired. Please resend.");
      return;
    }
    if (code !== challenge.otpCode) {
      setError(isBn ? "ভুল OTP কোড।" : "Invalid OTP code.");
      return;
    }

    const newCitizenId = `CIT-2026-${String(Math.floor(1000 + Math.random() * 8999))}`;
    const isNid = challenge.identifierType === "nid";
    const idVal = challenge.identifier || "19991234567890099";

    updateDb((prev) => ({
      ...prev,
      citizens: [
        ...prev.citizens,
        {
          id: `acc-${newCitizenId}`,
          citizenId: newCitizenId,
          nameBn: "নতুন ডেমো নাগরিক",
          nameEn: "New Demo Citizen",
          dob: "1998-05-12",
          brn: isNid ? `1998${idVal.slice(-13)}` : idVal,
          maskedBrn: maskId(isNid ? `1998${idVal.slice(-13)}` : idVal),
          nid: isNid ? idVal : undefined,
          maskedNid: isNid ? maskId(idVal) : undefined,
          verifiedMobile: challenge.selectedPhone!,
          maskedMobile: maskMobile(challenge.selectedPhone!),
          activePhones: [challenge.selectedPhone!],
          password: challenge.passwordDraft || "Password@123",
          status: "active",
          consentAccepted: false,
          consents: [
            {
              id: "con-1",
              purposeBn: "নথি তুলনা ও অসংগতি বিশ্লেষণ (আবশ্যিক)",
              purposeEn: "Document comparison & mismatch analysis (Required)",
              version: "v1.0",
              required: true,
              granted: false,
              updatedAt: "2026-12-25",
            },
            {
              id: "con-2",
              purposeBn: "সেতু AI সহায়ক খসড়া প্রস্তুতি (ঐচ্ছিক)",
              purposeEn: "Setu AI assistant draft preparation (Optional)",
              version: "v1.0",
              required: false,
              granted: false,
              updatedAt: "2026-12-25",
            },
          ],
        },
      ],
    }));

    setChallenge({ ...challenge, otpUsed: true });
    router.push("/login?registered=1");
  };

  return (
    <section className="py-12 sm:py-16">
      <div className="nx-container max-w-lg">
        <div className="rounded-[var(--radius-panel)] border border-line bg-paper p-6 sm:p-8 shadow-sm">
          <p className="inline-flex rounded-full bg-warn-soft px-3 py-1 text-xs font-semibold text-warn">
            {isBn ? "ডেমো নিবন্ধন · ধাপ ৩/৩ (Mock Inbox: 123456)" : "Demo Registration · Step 3/3 (Mock Inbox: 123456)"}
          </p>
          <h1 className="mt-3 text-2xl font-bold text-ink">
            {isBn ? "নিবন্ধন OTP যাচাই" : "Registration OTP Verification"}
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            {isBn
              ? `${challenge.maskedPhone} নম্বরে পাঠানো ৬ অঙ্কের OTP লিখুন।`
              : `Enter the 6-digit OTP sent to ${challenge.maskedPhone}.`}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="reg-otp" className="block text-xs font-semibold text-ink">
                {isBn ? "৬ অঙ্কের OTP *" : "6-digit OTP *"}
              </label>
              <input
                id="reg-otp"
                type="text"
                inputMode="numeric"
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="123456"
                className="mt-1 w-full rounded-xl border border-line-strong bg-cream px-3.5 py-2.5 text-sm tracking-widest text-ink"
              />
            </div>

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
              {isBn ? "যাচাই ও অ্যাকাউন্ট তৈরি করুন" : "Verify & Create Account"}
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
