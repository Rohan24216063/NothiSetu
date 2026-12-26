"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { useLanguage } from "@/lib/i18n/language-provider";
import { maskMobile, normalizeDigits } from "@/lib/mock-store";
import { usePortal } from "@/lib/portal-context";

export default function RegisterPhonePage() {
  const router = useRouter();
  const { locale } = useLanguage();
  const { challenge, setChallenge } = usePortal();
  const isBn = locale === "bn";

  const isBrn = challenge?.identifierType === "brn";
  const eligibleChoices = isBrn
    ? [
        { labelBn: "বাবার NID সক্রিয় মোবাইল", labelEn: "Father's NID Active Mobile", number: "01711000011" },
        { labelBn: "মায়ের NID সক্রিয় মোবাইল", labelEn: "Mother's NID Active Mobile", number: "01911000033" },
      ]
    : [
        { labelBn: "নিজ NID সক্রিয় মোবাইল ১", labelEn: "Own NID Active Mobile 1", number: "01711000044" },
        { labelBn: "নিজ NID সক্রিয় মোবাইল ২", labelEn: "Own NID Active Mobile 2", number: "01811000055" },
      ];

  const [selectedChoice, setSelectedChoice] = useState(eligibleChoices[0].number);
  const [phoneInput, setPhoneInput] = useState(eligibleChoices[0].number);
  const [error, setError] = useState("");

  if (!challenge || challenge.type !== "register") {
    return (
      <section className="py-16">
        <div className="nx-container max-w-md text-center">
          <p className="text-sm text-muted">
            {isBn ? "নিবন্ধন সেশন পাওয়া যায়নি। অনুগ্রহ করে আবার শুরু করুন।" : "Registration session not found."}
          </p>
          <Link href="/register" className="mt-4 inline-flex rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white">
            {isBn ? "নিবন্ধনে ফিরুন" : "Back to Register"}
          </Link>
        </div>
      </section>
    );
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const normalized = normalizeDigits(phoneInput);
    const matched = eligibleChoices.find((c) => c.number === normalized);
    if (!matched) {
      setError(
        isBn
          ? "নির্বাচিত নম্বরটি আপনার অনুমোদিত NID/পিতা-মাতার সক্রিয় তালিকায় নেই।"
          : "Selected number is not in your eligible NID/parents' active list.",
      );
      return;
    }

    setChallenge({
      ...challenge,
      selectedPhone: normalized,
      maskedPhone: maskMobile(normalized),
      otpCode: "123456",
      otpExpiresAt: Date.now() + 180_000,
      otpUsed: false,
      attempts: 0,
    });
    router.push("/register/otp");
  };

  return (
    <section className="py-12 sm:py-16">
      <div className="nx-container max-w-lg">
        <div className="rounded-[var(--radius-panel)] border border-line bg-paper p-6 sm:p-8 shadow-sm">
          <p className="inline-flex rounded-full bg-warn-soft px-3 py-1 text-xs font-semibold text-warn">
            {isBn ? "নাগরিক নিবন্ধন · ধাপ ২/৩" : "Citizen Registration · Step 2/3"}
          </p>
          <h1 className="mt-3 text-2xl font-bold text-ink">
            {isBn ? "মোবাইল নম্বর নির্বাচন ও যাচাই" : "Mobile Number Selection & Verification"}
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            {isBrn
              ? isBn
                ? "BRN-only নাগরিক হিসেবে বাবা বা মায়ের NID-এর সক্রিয় মোবাইল নম্বর নির্বাচন করুন।"
                : "As a BRN-only citizen, select an active mobile number from father's or mother's NID."
              : isBn
                ? "আপনার নিজ NID-এর সক্রিয় মোবাইল নম্বরগুলোর যেকোনো একটি নির্বাচন করুন।"
                : "Select one of your own NID active mobile numbers."}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="space-y-2">
              {eligibleChoices.map((choice) => (
                <label
                  key={choice.number}
                  className={`flex items-center justify-between rounded-xl border p-3.5 cursor-pointer ${
                    selectedChoice === choice.number
                      ? "border-brand bg-brand-soft/50"
                      : "border-line bg-cream"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="phoneChoice"
                      checked={selectedChoice === choice.number}
                      onChange={() => {
                        setSelectedChoice(choice.number);
                        setPhoneInput(choice.number);
                      }}
                    />
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        {isBn ? choice.labelBn : choice.labelEn}
                      </p>
                      <p className="text-xs text-muted">{maskMobile(choice.number)}</p>
                    </div>
                  </div>
                </label>
              ))}
            </div>

            <div>
              <label htmlFor="phone-verify" className="block text-xs font-semibold text-ink">
                {isBn ? "নির্বাচিত পূর্ণ মোবাইল নম্বর লিখুন *" : "Enter selected full mobile number *"}
              </label>
              <input
                id="phone-verify"
                type="text"
                required
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                className="mt-1 w-full rounded-xl border border-line-strong bg-cream px-3.5 py-2.5 text-sm text-ink"
              />
            </div>

            {error && (
              <p role="alert" className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-xs font-semibold text-danger">
                {error}
              </p>
            )}

            <div className="flex gap-3">
              <Link
                href="/register"
                className="flex-1 rounded-full border border-line-strong py-2.5 text-center text-sm font-semibold text-ink hover:bg-brand-soft"
              >
                {isBn ? "পেছনে" : "Back"}
              </Link>
              <button
                type="submit"
                className="flex-1 rounded-full bg-brand py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
              >
                {isBn ? "OTP পাঠান" : "Send OTP"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
