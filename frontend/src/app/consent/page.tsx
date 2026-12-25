"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { API_MODE, nothiSetuApi } from "@/lib/api/client";
import { useLanguage } from "@/lib/i18n/language-provider";
import { usePortal } from "@/lib/portal-context";

export default function ConsentPage() {
  const router = useRouter();
  const { locale } = useLanguage();
  const { session, setSession, updateDb, logout } = usePortal();
  const isBn = locale === "bn";

  const [requiredChecked, setRequiredChecked] = useState(false);
  const [optionalChecked, setOptionalChecked] = useState(false);
  const [error, setError] = useState("");

  if (!session || session.role !== "citizen") {
    return (
      <section className="py-16 text-center">
        <p className="text-sm text-muted">
          {isBn ? "সম্মতি প্রদানের জন্য আগে লগইন করুন।" : "Please sign in first to review consent."}
        </p>
      </section>
    );
  }

  const handleAccept = async () => {
    if (!requiredChecked) {
      setError(
        isBn
          ? "আবশ্যিক গোপনীয়তা ও তথ্য ব্যবহারের সম্মতি নির্বাচন করুন।"
          : "Please check the required privacy and data usage consent.",
      );
      return;
    }
    if (API_MODE === "live") {
      try {
        await nothiSetuApi.saveConsents(session.userId, {
          requiredGranted: true,
          optionalAiGranted: optionalChecked,
        });
        setSession({ ...session, consentRequired: false });
        router.push("/dashboard");
      } catch {
        setError(isBn ? "সম্মতি সংরক্ষণ ব্যর্থ হয়েছে।" : "Failed to save consent.");
      }
      return;
    }
    updateDb((prev) => ({
      ...prev,
      citizens: prev.citizens.map((c) =>
        c.citizenId === session.userId
          ? {
              ...c,
              consentAccepted: true,
              consents: c.consents.map((item) => ({
                ...item,
                granted: item.required ? true : optionalChecked,
                updatedAt: "2026-12-25",
              })),
            }
          : c,
      ),
    }));
    setSession({ ...session, consentRequired: false });
    router.push("/dashboard");
  };

  const handleDecline = () => {
    logout();
    router.push("/login");
  };

  return (
    <section className="py-12 sm:py-16">
      <div className="nx-container max-w-xl">
        <div className="rounded-[var(--radius-panel)] border border-line bg-paper p-6 sm:p-8 shadow-sm space-y-5">
          <p className="inline-flex rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-dark">
            {isBn ? "গোপনীয়তা ও সম্মতি · সংস্করণ v1.0" : "Privacy & Consent · Version v1.0"}
          </p>
          <h1 className="text-2xl font-bold text-ink">
            {isBn ? "তথ্য ব্যবহারের সম্মতি নিশ্চিত করুন" : "Confirm Data Usage Consent"}
          </h1>
          <p className="text-sm text-muted">
            {isBn
              ? "আপনার নথি তুলনা ও সংশোধন প্রক্রিয়া পরিচালনার জন্য নিচের আবশ্যিক সম্মতি প্রয়োজন। ঐচ্ছিক সম্মতি ডিফল্টভাবে অনির্বাচিত থাকে।"
              : "Required consent is needed to compare your documents and process correction drafts. Optional scopes are unchecked by default."}
          </p>

          <div className="space-y-3">
            <label className="flex items-start gap-3 rounded-xl border border-line bg-cream p-4 cursor-pointer">
              <input
                type="checkbox"
                checked={requiredChecked}
                onChange={(e) => setRequiredChecked(e.target.checked)}
                className="mt-1"
              />
              <span className="text-sm text-ink">
                <strong>{isBn ? "আবশ্যিক:" : "Required:"}</strong>{" "}
                {isBn
                  ? "আমার নিজস্ব ডেমো নথিসমূহ তুলনা, অসংগতি শনাক্তকরণ ও সংশোধনের আবেদন প্রক্রিয়াকরণে সম্মতি দিচ্ছি।"
                  : "I consent to comparing my own demo documents, identifying mismatches, and processing correction applications."}
              </span>
            </label>

            <label className="flex items-start gap-3 rounded-xl border border-line bg-cream p-4 cursor-pointer">
              <input
                type="checkbox"
                checked={optionalChecked}
                onChange={(e) => setOptionalChecked(e.target.checked)}
                className="mt-1"
              />
              <span className="text-sm text-ink">
                <strong>{isBn ? "ঐচ্ছিক:" : "Optional:"}</strong>{" "}
                {isBn
                  ? "সেতু AI সহায়ককে আমার নথির সীমিত তথ্য ব্যবহার করে খসড়া প্রস্তুত করতে অনুমতি দিচ্ছি।"
                  : "I allow Setu AI Assistant to prepare drafts using my authorized record scope."}
              </span>
            </label>
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-xs font-semibold text-danger">
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={handleAccept}
              className="flex-1 rounded-full bg-brand py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
            >
              {isBn ? "সম্মতি দিন ও ড্যাশবোর্ডে যান" : "Accept & Enter Dashboard"}
            </button>
            <button
              type="button"
              onClick={handleDecline}
              className="rounded-full border border-line-strong px-5 py-2.5 text-sm font-semibold text-danger hover:bg-danger-soft"
            >
              {isBn ? "প্রত্যাখ্যান ও লগআউট" : "Decline & Logout"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
