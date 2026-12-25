"use client";

import { PortalShell } from "@/components/layout/portal-shell";
import { useLanguage } from "@/lib/i18n/language-provider";
import { usePortal } from "@/lib/portal-context";

export default function OfficerAnalyticsPage() {
  const { locale } = useLanguage();
  const { db, session } = usePortal();
  const isBn = locale === "bn";

  const mine = db.cases.filter((c) => c.status !== "DRAFT" && c.assignedOfficerId === session?.userId);
  const approved = mine.filter((c) => c.status === "APPROVED").length;
  const rejected = mine.filter((c) => c.status === "REJECTED").length;
  const active = mine.length - approved - rejected;

  return (
    <PortalShell
      role="officer"
      titleBn="কর্মকর্তা বিশ্লেষণ"
      titleEn="Officer Analytics"
      breadcrumbBn="কর্মকর্তা পোর্টাল / বিশ্লেষণ"
      breadcrumbEn="Officer Portal / Analytics"
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-[var(--radius-card)] border border-line bg-paper p-5">
          <p className="text-xs text-muted">{isBn ? "চলমান কেস" : "Active Cases"}</p>
          <p className="mt-2 text-2xl font-bold text-ink">{active}</p>
        </div>
        <div className="rounded-[var(--radius-card)] border border-line bg-paper p-5">
          <p className="text-xs text-muted">{isBn ? "অনুমোদিত" : "Approved"}</p>
          <p className="mt-2 text-2xl font-bold text-brand">{approved}</p>
        </div>
        <div className="rounded-[var(--radius-card)] border border-line bg-paper p-5">
          <p className="text-xs text-muted">{isBn ? "প্রত্যাখ্যাত" : "Rejected"}</p>
          <p className="mt-2 text-2xl font-bold text-danger">{rejected}</p>
        </div>
      </div>
    </PortalShell>
  );
}
