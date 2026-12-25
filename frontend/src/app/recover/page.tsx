"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { useLanguage } from "@/lib/i18n/language-provider";
import { normalizeDigits } from "@/lib/mock-store";
import { usePortal } from "@/lib/portal-context";

export default function RecoverPage() {
  const router = useRouter();
  const { locale } = useLanguage();
  const { db, updateDb } = usePortal();
  const isBn = locale === "bn";

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [identifier, setIdentifier] = useState("");
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [targetCitizenId, setTargetCitizenId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const handleStep1 = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const normId = normalizeDigits(identifier);
    const normMob = normalizeDigits(mobile);
    const match = db.citizens.find(
      (c) => (c.nid === normId || c.brn === normId) && c.verifiedMobile === normMob,
    );
    if (!match) {
      setError(
        isBn
          ? "তথ্য যাচাই করা যায়নি। সঠিক NID/BRN এবং যাচাইকৃত মোবাইল নম্বর দিন।"
          : "Could not verify details. Check NID/BRN and verified mobile.",
      );
      return;
    }
    setTargetCitizenId(match.citizenId);
    setStep(2);
  };

  const handleStep2 = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (normalizeDigits(otp) !== "112233") {
      setError(isBn ? "ভুল রিকভারি OTP (ডেমো কোড: 112233)।" : "Invalid recovery OTP (Demo code: 112233).");
      return;
    }
    setStep(3);
  };

  const handleStep3 = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (newPwd.length < 8 || newPwd !== confirmPwd) {
      setError(
        isBn
          ? "নতুন পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে এবং উভয় ঘরে মিলতে হবে।"
          : "New password must be at least 8 characters and match.",
      );
      return;
    }
    updateDb((prev) => ({
      ...prev,
      citizens: prev.citizens.map((c) =>
        c.citizenId === targetCitizenId ? { ...c, password: newPwd } : c,
      ),
    }));
    router.push("/login?recovered=1");
  };

  return (
    <section className="py-12 sm:py-16">
      <div className="nx-container max-w-lg">
        <div className="rounded-[var(--radius-panel)] border border-line bg-paper p-6 sm:p-8 shadow-sm">
          <p className="inline-flex rounded-full bg-warn-soft px-3 py-1 text-xs font-semibold text-warn">
            {isBn ? `অ্যাকাউন্ট রিকভারি · ধাপ ${step}/৩` : `Account Recovery · Step ${step}/3`}
          </p>
          <h1 className="mt-3 text-2xl font-bold text-ink">
            {isBn ? "পাসওয়ার্ড পুনরুদ্ধার" : "Recover Account Password"}
          </h1>

          {step === 1 && (
            <form onSubmit={handleStep1} className="mt-6 space-y-4">
              <div>
                <label htmlFor="rec-id" className="block text-xs font-semibold text-ink">
                  {isBn ? "NID বা BRN *" : "NID or BRN *"}
                </label>
                <input
                  id="rec-id"
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-line-strong bg-cream px-3.5 py-2.5 text-sm text-ink"
                />
              </div>
              <div>
                <label htmlFor="rec-mob" className="block text-xs font-semibold text-ink">
                  {isBn ? "যাচাইকৃত মোবাইল নম্বর *" : "Verified Mobile Number *"}
                </label>
                <input
                  id="rec-mob"
                  type="text"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-line-strong bg-cream px-3.5 py-2.5 text-sm text-ink"
                />
              </div>
              {error && <p role="alert" className="rounded-xl bg-danger-soft p-3 text-xs font-semibold text-danger">{error}</p>}
              <button type="submit" className="w-full rounded-full bg-brand py-2.5 text-sm font-semibold text-white">
                {isBn ? "রিকভারি OTP পাঠান" : "Send Recovery OTP"}
              </button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleStep2} className="mt-6 space-y-4">
              <p className="text-xs text-muted">
                {isBn ? "ডেমো রিকভারি OTP: 112233" : "Demo Recovery OTP: 112233"}
              </p>
              <input
                aria-label="Recovery OTP"
                type="text"
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="112233"
                className="w-full rounded-xl border border-line-strong bg-cream px-3.5 py-2.5 text-center tracking-widest text-sm text-ink"
              />
              {error && <p role="alert" className="rounded-xl bg-danger-soft p-3 text-xs font-semibold text-danger">{error}</p>}
              <button type="submit" className="w-full rounded-full bg-brand py-2.5 text-sm font-semibold text-white">
                {isBn ? "OTP যাচাই করুন" : "Verify OTP"}
              </button>
            </form>
          )}

          {step === 3 && (
            <form onSubmit={handleStep3} className="mt-6 space-y-4">
              <div>
                <label htmlFor="rec-npwd" className="block text-xs font-semibold text-ink">
                  {isBn ? "নতুন পাসওয়ার্ড *" : "New Password *"}
                </label>
                <input
                  id="rec-npwd"
                  type="password"
                  required
                  value={newPwd}
                  onChange={(e) => setNewPwd(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-line-strong bg-cream px-3.5 py-2.5 text-sm text-ink"
                />
              </div>
              <div>
                <label htmlFor="rec-cpwd" className="block text-xs font-semibold text-ink">
                  {isBn ? "পাসওয়ার্ড নিশ্চিত করুন *" : "Confirm Password *"}
                </label>
                <input
                  id="rec-cpwd"
                  type="password"
                  required
                  value={confirmPwd}
                  onChange={(e) => setConfirmPwd(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-line-strong bg-cream px-3.5 py-2.5 text-sm text-ink"
                />
              </div>
              {error && <p role="alert" className="rounded-xl bg-danger-soft p-3 text-xs font-semibold text-danger">{error}</p>}
              <button type="submit" className="w-full rounded-full bg-brand py-2.5 text-sm font-semibold text-white">
                {isBn ? "পাসওয়ার্ড হালনাগাদ করুন" : "Reset Password"}
              </button>
            </form>
          )}

          <p className="mt-5 text-center text-xs">
            <Link href="/login" className="font-semibold text-brand hover:underline">
              ← {isBn ? "লগইনে ফিরুন" : "Back to Login"}
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
