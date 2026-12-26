"use client";

import { PortalShell } from "@/components/layout/portal-shell";
import { useLanguage } from "@/lib/i18n/language-provider";
import { usePortal } from "@/lib/portal-context";

export default function AdminAiPage() {
  const { locale } = useLanguage();
  const { db } = usePortal();
  const isBn = locale === "bn";

  return (
    <PortalShell
      role="admin"
      titleBn="AI ব্যবস্থাপনা ও মূল্যায়ন"
      titleEn="AI Management & Evaluation"
      breadcrumbBn="অ্যাডমিন পোর্টাল / AI ব্যবস্থাপনা"
      breadcrumbEn="Admin Portal / AI Management"
    >
      <div className="space-y-5">
        <div className="rounded-[var(--radius-card)] border border-line bg-paper p-5 text-xs space-y-2">
          <h2 className="text-sm font-bold text-ink">{isBn ? "সার্ভিস অবস্থা" : "Service Status"}</h2>
          <p>Comparison Service: <span className="font-bold text-warn uppercase">{db.settings.comparisonServiceStatus}</span></p>
          <p>RAG / OCR: <span className="font-bold text-muted uppercase">PLANNED (Not Live)</span></p>
          <p className="text-muted">
            {isBn
              ? "AI কখনো চূড়ান্ত সিদ্ধান্ত বা অনুমোদন দিতে পারবে না।"
              : "AI is strictly prohibited from issuing final approvals or verdicts."}
          </p>
        </div>

        <div className="rounded-[var(--radius-card)] border border-line bg-paper p-5 text-xs space-y-2">
          <h2 className="text-sm font-bold text-ink">{isBn ? "নথি যাচাই মূল্যায়ন (Evaluation)" : "Verification Evaluation"}</h2>
          <p className="text-muted">
            {isBn
              ? "রেজিস্ট্রি মূল্যায়ন: ৫,০০০ নাগরিকের নথি তুলনা ও যাচাই পাইপলাইন সক্রিয়।"
              : "Registry evaluation: 5,000 citizen document comparison & verification pipeline active."}
          </p>
        </div>
      </div>
    </PortalShell>
  );
}
