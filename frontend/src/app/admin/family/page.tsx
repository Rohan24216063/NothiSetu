"use client";

import { PortalShell } from "@/components/layout/portal-shell";
import { useLanguage } from "@/lib/i18n/language-provider";
import { usePortal } from "@/lib/portal-context";

export default function AdminFamilyPage() {
  const { locale } = useLanguage();
  const { db } = usePortal();
  const isBn = locale === "bn";

  const unresolved = db.family.filter((f) => f.evidenceStatus === "unresolved");

  return (
    <PortalShell
      role="admin"
      titleBn="পারিবারিক অখণ্ডতা ও অমীমাংসিত রেফারেন্স"
      titleEn="Family Relationship Integrity & Issues"
      breadcrumbBn="অ্যাডমিন পোর্টাল / পারিবারিক অখণ্ডতা"
      breadcrumbEn="Admin Portal / Family Integrity"
    >
      <div className="space-y-4">
        <p className="text-xs text-muted">
          {isBn
            ? "নামের মিল দিয়ে স্বয়ংক্রিয় পারিবারিক লিংক নিষিদ্ধ; অমীমাংসিত রেফারেন্স ম্যানুয়াল যাচাইয়ের জন্য চিহ্নিত।"
            : "Name-based automatic linking is prohibited; unresolved references are flagged for manual review."}
        </p>
        {unresolved.map((u) => (
          <div key={u.id} className="rounded-[var(--radius-card)] border border-warn bg-paper p-5 text-xs space-y-1">
            <p className="text-sm font-bold text-ink">{u.name} ({isBn ? u.relationLabelBn : u.relationLabelEn}) — {u.maskedId}</p>
            <p className="text-muted">{u.sourceRef}</p>
            {u.note && <p className="text-warn font-semibold">{u.note}</p>}
          </div>
        ))}
      </div>
    </PortalShell>
  );
}
