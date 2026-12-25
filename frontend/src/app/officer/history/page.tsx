"use client";

import Link from "next/link";

import { PortalShell } from "@/components/layout/portal-shell";
import { useLanguage } from "@/lib/i18n/language-provider";
import { usePortal } from "@/lib/portal-context";

export default function OfficerHistoryPage() {
  const { locale } = useLanguage();
  const { db, session } = usePortal();
  const isBn = locale === "bn";

  const completed = db.cases.filter(
    (c) =>
      c.assignedOfficerId === session?.userId &&
      (c.status === "APPROVED" || c.status === "REJECTED"),
  );

  return (
    <PortalShell
      role="officer"
      titleBn="আবেদনের ইতিহাস ও সম্পন্ন কেস"
      titleEn="Application History & Completed Cases"
      breadcrumbBn="কর্মকর্তা পোর্টাল / ইতিহাস"
      breadcrumbEn="Officer Portal / History"
    >
      <div className="space-y-3">
        {completed.length === 0 ? (
          <p className="rounded-2xl border border-line bg-paper p-8 text-center text-sm text-muted">
            {isBn ? "এখনো কোনো সম্পন্ন আবেদন নেই।" : "No completed applications yet."}
          </p>
        ) : (
          completed.map((c) => (
            <Link
              key={c.id}
              href={`/officer/cases/${c.id}`}
              className="block rounded-[var(--radius-card)] border border-line bg-paper p-5 hover:border-brand"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-ink">{c.id} · {c.targetField}</p>
                <span
                  className={`rounded-full px-3 py-0.5 text-xs font-semibold ${
                    c.status === "APPROVED"
                      ? "bg-brand-soft text-brand-dark"
                      : "bg-danger-soft text-danger"
                  }`}
                >
                  {c.status}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted">{c.decisionReason}</p>
              <p className="mt-1 text-[11px] text-muted">{c.updatedAt}</p>
            </Link>
          ))
        )}
      </div>
    </PortalShell>
  );
}
