"use client";

import Link from "next/link";

import { useLanguage } from "@/lib/i18n/language-provider";
import { SERVICE_DETAILS } from "@/lib/mock-store";
import type { DocumentType } from "@/lib/types";

export function ServiceDetail({ id }: { id: DocumentType | "birth-registration" }) {
  const { locale } = useLanguage();
  const isBn = locale === "bn";
  const key: DocumentType = id === "birth-registration" ? "birth" : id;
  const info = SERVICE_DETAILS[key];

  return (
    <section className="py-12 sm:py-16">
      <div className="nx-container max-w-4xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/#services"
            className="text-sm font-semibold text-brand hover:underline"
          >
            ← {isBn ? "সব সেবায় ফিরুন" : "Back to all services"}
          </Link>
          <span className="rounded-full bg-warn-soft px-3 py-1 text-xs font-semibold text-warn">
            {isBn ? "ডেমো নির্দেশিকা · বাস্তব সরকারি সেবা নয়" : "Demo Guidance · Not Official Service"}
          </span>
        </div>

        <div className="rounded-[var(--radius-panel)] border border-line bg-paper p-6 sm:p-8 shadow-sm space-y-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-ink">
              {isBn ? info.titleBn : info.titleEn}
            </h1>
            <p className="mt-3 text-base text-muted leading-relaxed">
              {isBn ? info.purposeBn : info.purposeEn}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-line bg-cream p-4">
              <h2 className="text-sm font-bold text-ink">
                {isBn ? "প্রযোজ্য নথিসমূহ" : "Applicable Documents"}
              </h2>
              <ul className="mt-2 space-y-1.5 text-sm text-muted list-disc list-inside">
                {(isBn ? info.applicableDocsBn : info.applicableDocsEn).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-line bg-cream p-4">
              <h2 className="text-sm font-bold text-ink">
                {isBn ? "প্রয়োজনীয় প্রমাণ" : "Supporting Evidence"}
              </h2>
              <ul className="mt-2 space-y-1.5 text-sm text-muted list-disc list-inside">
                {(isBn ? info.requiredEvidenceBn : info.requiredEvidenceEn).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-brand-soft/40 p-5">
            <h2 className="text-sm font-bold text-ink">
              {isBn ? "পর্যালোচিত নির্দেশনা (Reviewed Guidance)" : "Reviewed Guidance"}
            </h2>
            <ul className="mt-2 space-y-2 text-sm text-ink list-disc list-inside">
              {(isBn ? info.guidanceBn : info.guidanceEn).map((g) => (
                <li key={g}>{g}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-line p-4 text-sm text-muted">
            <p className="font-semibold text-ink">
              {isBn ? "সম্ভাব্য নির্ভরতা (Dependencies)" : "Potential Dependencies"}
            </p>
            <ul className="mt-1.5 list-disc list-inside space-y-1">
              {(isBn ? info.dependenciesBn : info.dependenciesEn).map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
            <div className="text-xs text-muted">
              <p>
                {isBn ? "তথ্যসূত্র:" : "Source:"} <span className="font-semibold text-ink">{info.source || (isBn ? "অজানা" : "Unknown")}</span>
              </p>
              <p>
                {isBn ? "হালনাগাদ:" : "Updated:"} {info.updatedAt}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/login"
                className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
              >
                {isBn ? "লগইন করে নিজের নথি যাচাই করুন" : "Login to Verify Your Records"}
              </Link>
              <Link
                href="/register"
                className="rounded-full border border-line-strong px-5 py-2.5 text-sm font-semibold text-ink hover:bg-brand-soft"
              >
                {isBn ? "নিবন্ধন করুন" : "Register"}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
