"use client";

import { PortalShell } from "@/components/layout/portal-shell";
import { useLanguage } from "@/lib/i18n/language-provider";

const ROLES = [
  { role: "CITIZEN", descBn: "নিজের নথি read-only দেখা, খসড়া ও আবেদন জমা", descEn: "Read-only own documents, draft & submit applications" },
  { role: "OFFICER", descBn: "নির্ধারিত আবেদন পর্যালোচনা, প্রমাণ অনুরোধ, অনুমোদন/প্রত্যাখ্যান/রেফার", descEn: "Review assigned cases, request evidence, approve/reject/refer" },
  { role: "ADMIN", descBn: "ব্যবহারকারী, বরাদ্দ, নলেজ বেস, গভর্ন্যান্স ও অডিট (সরাসরি নথি সম্পাদনা নিষিদ্ধ)", descEn: "Users, assignment, knowledge, governance & audit (no direct document edits)" },
];

export default function AdminRolesPage() {
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  return (
    <PortalShell
      role="admin"
      titleBn="ভূমিকা ও অনুমতি (RBAC Matrix)"
      titleEn="Roles & Permissions (RBAC Matrix)"
      breadcrumbBn="অ্যাডমিন পোর্টাল / ভূমিকা ও অনুমতি"
      breadcrumbEn="Admin Portal / Roles & Permissions"
    >
      <div className="space-y-4">
        {ROLES.map((r) => (
          <div key={r.role} className="rounded-[var(--radius-card)] border border-line bg-paper p-5">
            <h2 className="text-sm font-bold text-brand">{r.role}</h2>
            <p className="mt-1 text-xs text-muted">{isBn ? r.descBn : r.descEn}</p>
          </div>
        ))}
      </div>
    </PortalShell>
  );
}
