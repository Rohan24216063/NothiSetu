"use client";

import { PortalShell } from "@/components/layout/portal-shell";
import { useLanguage } from "@/lib/i18n/language-provider";
import { usePortal } from "@/lib/portal-context";

export default function AdminAuditPage() {
  const { locale } = useLanguage();
  const { db } = usePortal();
  const isBn = locale === "bn";

  return (
    <PortalShell
      role="admin"
      titleBn="অডিট লগ (Immutable & Redacted)"
      titleEn="Audit Logs (Immutable & Redacted)"
      breadcrumbBn="অ্যাডমিন পোর্টাল / অডিট লগ"
      breadcrumbEn="Admin Portal / Audit Logs"
    >
      <div className="space-y-3">
        {db.auditLogs.map((log) => (
          <div key={log.id} className="rounded-[var(--radius-card)] border border-line bg-paper p-4 text-xs flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-bold text-ink">{log.action} · {log.resourceRef}</p>
              <p className="text-muted">{isBn ? log.summaryBn : log.summaryEn}</p>
              <p className="text-[11px] text-muted mt-0.5">
                Actor: {log.actorRole} ({log.actorId}) · {log.timestamp}
              </p>
            </div>
            <span className="rounded-full bg-brand-soft px-2.5 py-0.5 font-semibold text-brand-dark uppercase">
              {log.outcome}
            </span>
          </div>
        ))}
      </div>
    </PortalShell>
  );
}
