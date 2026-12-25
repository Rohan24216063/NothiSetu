"use client";

import { PortalShell } from "@/components/layout/portal-shell";
import { useLanguage } from "@/lib/i18n/language-provider";
import { usePortal } from "@/lib/portal-context";

export default function AdminDocumentsPage() {
  const { locale } = useLanguage();
  const { db } = usePortal();
  const isBn = locale === "bn";

  return (
    <PortalShell
      role="admin"
      titleBn="নথি রেজিস্ট্রি ব্যবস্থাপনা (Read-Only)"
      titleEn="Document Registry Management (Read-Only)"
      breadcrumbBn="অ্যাডমিন পোর্টাল / নথি রেজিস্ট্রি"
      breadcrumbEn="Admin Portal / Document Registry"
    >
      <div className="space-y-4">
        <p className="rounded-xl bg-warn-soft px-4 py-2.5 text-xs text-ink">
          {isBn
            ? "নীতিমালা: অ্যাডমিন সরাসরি কোনো নথির ফিল্ড সম্পাদনা করতে পারবেন না; সংশোধন কেবল কর্মকর্তার অনুমোদিত কেস দিয়ে।"
            : "Policy: Admins cannot directly edit document fields; corrections happen only via officer-approved cases."}
        </p>
        <div className="space-y-2">
          {db.documents.map((d) => (
            <div key={d.id} className="rounded-[var(--radius-card)] border border-line bg-paper p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <p className="font-bold text-ink">{d.id} · {d.type.toUpperCase()} ({d.maskedNumber})</p>
                <p className="text-muted">Citizen: {d.citizenId} · {d.issuer} · v{d.version}</p>
              </div>
              <span className="rounded-full bg-cream border border-line px-3 py-0.5 font-semibold">{d.status}</span>
            </div>
          ))}
        </div>
      </div>
    </PortalShell>
  );
}
