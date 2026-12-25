"use client";

import { PortalShell } from "@/components/layout/portal-shell";
import { useLanguage } from "@/lib/i18n/language-provider";
import { usePortal } from "@/lib/portal-context";

export default function AdminAnalyticsPage() {
  const { locale } = useLanguage();
  const { db } = usePortal();
  const isBn = locale === "bn";

  return (
    <PortalShell
      role="admin"
      titleBn="সিস্টেম বিশ্লেষণ (Demo Aggregates)"
      titleEn="System Analytics (Demo Aggregates)"
      breadcrumbBn="অ্যাডমিন পোর্টাল / বিশ্লেষণ"
      breadcrumbEn="Admin Portal / Analytics"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[var(--radius-card)] border border-line bg-paper p-5">
          <p className="text-xs text-muted">{isBn ? "সিন্থেটিক ডেটাসেট" : "Synthetic Dataset"}</p>
          <p className="mt-2 text-2xl font-bold text-ink">5,000</p>
        </div>
        <div className="rounded-[var(--radius-card)] border border-line bg-paper p-5">
          <p className="text-xs text-muted">{isBn ? "নমুনা নথি" : "Sample Documents"}</p>
          <p className="mt-2 text-2xl font-bold text-ink">{db.documents.length}</p>
        </div>
        <div className="rounded-[var(--radius-card)] border border-line bg-paper p-5">
          <p className="text-xs text-muted">{isBn ? "শনাক্তকৃত অসংগতি" : "Detected Mismatches"}</p>
          <p className="mt-2 text-2xl font-bold text-warn">{db.mismatches.length}</p>
        </div>
        <div className="rounded-[var(--radius-card)] border border-line bg-paper p-5">
          <p className="text-xs text-muted">{isBn ? "মোট আবেদন" : "Total Cases"}</p>
          <p className="mt-2 text-2xl font-bold text-brand">{db.cases.length}</p>
        </div>
      </div>
    </PortalShell>
  );
}
