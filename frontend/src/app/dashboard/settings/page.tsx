"use client";

import Link from "next/link";
import { useState } from "react";

import { PortalShell } from "@/components/layout/portal-shell";
import { useLanguage } from "@/lib/i18n/language-provider";
import { usePortal } from "@/lib/portal-context";

export default function CitizenSettingsPage() {
  const { locale, setLocale } = useLanguage();
  const { db, session, updateDb } = usePortal();
  const isBn = locale === "bn";

  const citizen = db.citizens.find((c) => c.citizenId === session?.userId);
  const [msg, setMsg] = useState("");

  const toggleConsent = (consentId: string) => {
    updateDb((prev) => ({
      ...prev,
      citizens: prev.citizens.map((c) =>
        c.citizenId === citizen?.citizenId
          ? {
              ...c,
              consents: c.consents.map((item) =>
                item.id === consentId && !item.required
                  ? { ...item, granted: !item.granted, updatedAt: "2026-12-25" }
                  : item,
              ),
            }
          : c,
      ),
    }));
    setMsg(isBn ? "সম্মতির অবস্থা হালনাগাদ হয়েছে।" : "Consent preference updated.");
  };

  return (
    <PortalShell
      role="citizen"
      titleBn="অ্যাকাউন্ট সেটিংস, সম্মতি ও সাহায্য"
      titleEn="Account Settings, Consent & Help"
      breadcrumbBn="নাগরিক পোর্টাল / সেটিংস"
      breadcrumbEn="Citizen Portal / Settings"
    >
      <div className="space-y-6">
        {msg && <p className="rounded-xl bg-brand-soft px-4 py-2.5 text-xs font-semibold text-brand-dark">{msg}</p>}

        {/* পেজ 28 — Account Settings */}
        <div className="rounded-[var(--radius-card)] border border-line bg-paper p-6 space-y-4">
          <h2 className="text-base font-bold text-ink">
            {isBn ? "ভাষা ও অ্যাকাউন্ট নিরাপত্তা" : "Language & Account Security"}
          </h2>
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <span>{isBn ? "পছন্দের ভাষা:" : "Preferred Language:"}</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setLocale("bn")}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold ${locale === "bn" ? "bg-brand text-white" : "border border-line-strong"}`}
              >
                বাংলা
              </button>
              <button
                type="button"
                onClick={() => setLocale("en")}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold ${locale === "en" ? "bg-brand text-white" : "border border-line-strong"}`}
              >
                English
              </button>
            </div>
          </div>
          <p className="text-xs text-muted">
            {isBn ? "যাচাইকৃত মোবাইল (অপরিবর্তনযোগ্য):" : "Verified Mobile (Locked):"} <strong>{citizen?.maskedMobile}</strong>
          </p>
        </div>

        {/* পেজ 29 — Consent Management */}
        <div className="rounded-[var(--radius-card)] border border-line bg-paper p-6 space-y-3">
          <h2 className="text-base font-bold text-ink">
            {isBn ? "সম্মতি ব্যবস্থাপনা (Consent Management)" : "Consent Management"}
          </h2>
          {citizen?.consents.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-cream p-3.5 text-xs">
              <div>
                <p className="font-bold text-ink">{isBn ? item.purposeBn : item.purposeEn}</p>
                <p className="text-muted">
                  {item.version} · {item.updatedAt}
                </p>
              </div>
              <button
                type="button"
                disabled={item.required}
                onClick={() => toggleConsent(item.id)}
                className={`rounded-full px-3.5 py-1 font-semibold ${
                  item.granted ? "bg-brand text-white" : "border border-line-strong text-ink"
                } disabled:opacity-60`}
              >
                {item.granted ? (isBn ? "অনুমোদিত" : "Granted") : isBn ? "প্রত্যাহারকৃত" : "Revoked"}
              </button>
            </div>
          ))}
        </div>

        {/* পেজ 30 — সাহায্য ও অভিযোগ */}
        <div className="rounded-[var(--radius-card)] border border-line bg-paper p-6 space-y-3">
          <h2 className="text-base font-bold text-ink">
            {isBn ? "সাহায্য ও সহায়তা (Demo Support)" : "Help & Support (Demo)"}
          </h2>
          <p className="text-xs text-muted">
            {isBn
              ? "এটি একটি ডেমো সিস্টেম। কেস-সংক্রান্ত সহায়তার জন্য আপনার আবেদন বা পারিবারিক যাচাই পেজ ব্যবহার করুন।"
              : "This is a demo system. For case-specific help, open your application or family review page."}
          </p>
          <div className="flex flex-wrap gap-3 text-xs">
            <Link href="/#faq" className="font-semibold text-brand hover:underline">
              {isBn ? "সচরাচর জিজ্ঞাসা (FAQ) →" : "FAQ →"}
            </Link>
            <Link href="/dashboard/applications" className="font-semibold text-brand hover:underline">
              {isBn ? "আমার আবেদনসমূহ →" : "My Applications →"}
            </Link>
            <Link href="/dashboard/family" className="font-semibold text-brand hover:underline">
              {isBn ? "পারিবারিক সম্পর্ক যাচাই →" : "Family Review →"}
            </Link>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
