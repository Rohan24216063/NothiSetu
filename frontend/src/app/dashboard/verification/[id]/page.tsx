"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

import { PortalShell } from "@/components/layout/portal-shell";
import { useLanguage } from "@/lib/i18n/language-provider";
import { usePortal } from "@/lib/portal-context";

export default function CitizenMismatchDetailPage() {
  const params = useParams<{ id: string }>();
  const { locale } = useLanguage();
  const { db, session } = usePortal();
  const isBn = locale === "bn";

  const mismatch = db.mismatches.find(
    (m) => m.id === params.id && m.citizenId === session?.userId,
  );

  if (!mismatch) {
    return (
      <PortalShell role="citizen" titleBn="অসংগতি পাওয়া যায়নি" titleEn="Mismatch Not Found">
        <Link href="/dashboard/verification" className="text-sm font-semibold text-brand hover:underline">
          ← {isBn ? "তালিকায় ফিরুন" : "Back to Verification"}
        </Link>
      </PortalShell>
    );
  }

  return (
    <PortalShell
      role="citizen"
      titleBn={`${isBn ? mismatch.fieldLabelBn : mismatch.fieldLabelEn} — বিশ্লেষণ`}
      titleEn={`${mismatch.fieldLabelEn} — Analysis`}
      breadcrumbBn="নাগরিক পোর্টাল / নথি যাচাই / বিস্তারিত"
      breadcrumbEn="Citizen Portal / Verification / Detail"
      primaryAction={
        <Link
          href={`/dashboard/applications/new?mismatchId=${mismatch.id}`}
          className="rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
        >
          {isBn ? "সংশোধনের খসড়া তৈরি করুন" : "Create Correction Draft"}
        </Link>
      }
    >
      <div className="space-y-6">
        <div className="rounded-[var(--radius-card)] border border-line bg-paper p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                mismatch.category === "critical"
                  ? "bg-danger-soft text-danger"
                  : "bg-warn-soft text-warn"
              }`}
            >
              {mismatch.category.toUpperCase()}
            </span>
            <span className="text-xs text-muted">
              {isBn ? "AI কোনো চূড়ান্ত সিদ্ধান্ত বা প্রতারণার রায় দেয় না" : "AI does not issue final verdicts"}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-line bg-cream p-4">
              <p className="text-xs text-muted">
                {mismatch.sourceDocId} ({mismatch.sourceDocType.toUpperCase()}) — Raw Value
              </p>
              <p className="mt-1 text-base font-bold text-ink">{mismatch.sourceValue}</p>
              <Link
                href={`/dashboard/documents/${mismatch.sourceDocId}`}
                className="mt-2 inline-block text-xs font-semibold text-brand hover:underline"
              >
                {isBn ? "মূল নথি দেখুন →" : "Open source document →"}
              </Link>
            </div>
            <div className="rounded-xl border border-line bg-cream p-4">
              <p className="text-xs text-muted">
                {mismatch.targetDocId} ({mismatch.targetDocType.toUpperCase()}) — Raw Value
              </p>
              <p className="mt-1 text-base font-bold text-ink">{mismatch.targetValue}</p>
              <Link
                href={`/dashboard/documents/${mismatch.targetDocId}`}
                className="mt-2 inline-block text-xs font-semibold text-brand hover:underline"
              >
                {isBn ? "লক্ষ্য নথি দেখুন →" : "Open target document →"}
              </Link>
            </div>
          </div>

          <div className="rounded-xl bg-cream p-4 text-xs space-y-1">
            <p className="font-semibold text-ink">
              {isBn ? "নরমালাইজড তুলনা:" : "Normalized Comparison:"}
            </p>
            <p className="font-mono text-muted">{mismatch.normalizedComparison}</p>
            <p className="pt-2 text-sm text-ink">
              {isBn ? mismatch.explanationBn : mismatch.explanationEn}
            </p>
          </div>
        </div>

        {/* পেজ 18 — সমস্যা সমাধানের নির্দেশনা */}
        <div className="rounded-[var(--radius-card)] border border-line bg-paper p-6 space-y-4">
          <h2 className="text-base font-bold text-ink">
            {isBn ? "সমস্যা সমাধানের নির্দেশনা (Reviewed Guidance)" : "Resolution Guidance"}
          </h2>
          <ol className="list-decimal list-inside space-y-2 text-sm text-ink">
            {(isBn ? mismatch.guidanceStepsBn : mismatch.guidanceStepsEn).map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-xs text-muted">
            <span>
              {isBn ? "সূত্র:" : "Source:"} {mismatch.guidanceSource} ({mismatch.guidanceUpdatedAt})
            </span>
            <div className="flex gap-3">
              <Link
                href="/dashboard/assistant"
                className="rounded-full border border-line-strong px-4 py-1.5 font-semibold text-ink hover:bg-brand-soft"
              >
                {isBn ? "সেতু AI-কে জিজ্ঞাসা করুন" : "Ask Setu AI"}
              </Link>
              <Link
                href={`/dashboard/applications/new?mismatchId=${mismatch.id}`}
                className="rounded-full bg-brand px-4 py-1.5 font-semibold text-white hover:bg-brand-dark"
              >
                {isBn ? "খসড়া শুরু করুন" : "Start Draft"}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
