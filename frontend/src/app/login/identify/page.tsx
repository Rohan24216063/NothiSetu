"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { API_MODE, ApiError, nothiSetuApi } from "@/lib/api/client";
import { useLanguage } from "@/lib/i18n/language-provider";
import { normalizeDigits } from "@/lib/mock-store";
import { usePortal } from "@/lib/portal-context";

export default function LoginIdentifyPage() {
  const router = useRouter();
  const { locale } = useLanguage();
  const { db, challenge, setChallenge } = usePortal();
  const isBn = locale === "bn";

  const [idInput, setIdInput] = useState("");
  const [error, setError] = useState("");

  if (!challenge || challenge.type !== "login" || (API_MODE === "mock" && !challenge.candidateCitizenIds)) {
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

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const norm = normalizeDigits(idInput);
    if (API_MODE === "live") {
      try {
        const res = await nothiSetuApi.loginIdentify({
          flowId: challenge.flowId || "",
          identifier: norm,
        });
        setChallenge({
          ...challenge,
          flowId: res.flowId,
          maskedPhone: res.maskedMobile,
        });
        router.push("/login/verify-phone");
      } catch (err) {
        setError(
          err instanceof ApiError
            ? isBn
              ? "প্রদত্ত NID/BRN এই লগইন অনুরোধের সাথে মেলেনি।"
              : "Provided NID/BRN does not match this login challenge."
            : isBn
              ? "লাইভ সার্ভার ত্রুটি।"
              : "Live API error.",
        );
      }
      return;
    }
    const match = db.citizens.find(
      (c) =>
        challenge.candidateCitizenIds?.includes(c.citizenId) &&
        (c.nid === norm || c.brn === norm),
    );
    if (!match) {
      setError(
        isBn
          ? "প্রদত্ত NID/BRN এই লগইন অনুরোধের সাথে মেলেনি।"
          : "Provided NID/BRN does not match this login challenge.",
      );
      return;
    }
    setChallenge({
      ...challenge,
      citizenId: match.citizenId,
      maskedPhone: match.maskedMobile,
      candidateCitizenIds: undefined,
    });
    router.push("/login/verify-phone");
  };

  return (
    <section className="py-12 sm:py-16">
      <div className="nx-container max-w-lg">
        <div className="rounded-[var(--radius-panel)] border border-line bg-paper p-6 sm:p-8 shadow-sm">
          <p className="inline-flex rounded-full bg-info-soft px-3 py-1 text-xs font-semibold text-info">
            {isBn ? "শেয়ার্ড মোবাইল শনাক্তকরণ" : "Shared Mobile Identification"}
          </p>
          <h1 className="mt-3 text-2xl font-bold text-ink">
            {isBn ? "অতিরিক্ত NID বা BRN দিন" : "Provide Additional NID or BRN"}
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            {isBn
              ? "এই মোবাইল নম্বরে একাধিক অ্যাকাউন্ট যুক্ত আছে। নিরাপত্তার জন্য অন্য অ্যাকাউন্টের তথ্য দেখানো হচ্ছে না — আপনার নিজ NID বা BRN লিখুন।"
              : "Multiple accounts share this mobile number. For privacy, other accounts are hidden — enter your own NID or BRN."}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="identify-id" className="block text-xs font-semibold text-ink">
                {isBn ? "আপনার NID বা BRN *" : "Your NID or BRN *"}
              </label>
              <input
                id="identify-id"
                type="text"
                required
                value={idInput}
                onChange={(e) => setIdInput(e.target.value)}
                placeholder="1996100200301 or 20091234567890002"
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
              {isBn ? "শনাক্ত করুন" : "Identify Account"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
