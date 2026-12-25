"use client";

import { PortalShell } from "@/components/layout/portal-shell";
import { useLanguage } from "@/lib/i18n/language-provider";

const MCP_TOOLS = [
  { name: "document_compare_read", scope: "read-only", state: "planned" },
  { name: "draft_case_create", scope: "draft-only (no submit)", state: "planned" },
  { name: "knowledge_lookup", scope: "reviewed-sources-only", state: "planned" },
];

export default function AdminMcpPage() {
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  return (
    <PortalShell
      role="admin"
      titleBn="MCP ব্যবস্থাপনা (Planned)"
      titleEn="MCP Management (Planned)"
      breadcrumbBn="অ্যাডমিন পোর্টাল / MCP"
      breadcrumbEn="Admin Portal / MCP"
    >
      <div className="space-y-4">
        <p className="rounded-xl bg-warn-soft px-4 py-2.5 text-xs text-ink">
          {isBn
            ? "MCP ইন্টিগ্রেশন বর্তমানে পরিকল্পিত (Planned); কোনো আনরেস্ট্রিক্টেড এক্সিকিউশন বা সিক্রেট এখানে নেই।"
            : "MCP integration is currently Planned; unavailable tools are disabled and no secrets are displayed."}
        </p>
        <div className="space-y-2">
          {MCP_TOOLS.map((t) => (
            <div key={t.name} className="rounded-[var(--radius-card)] border border-line bg-paper p-4 flex items-center justify-between text-xs">
              <div>
                <p className="font-mono font-bold text-ink">{t.name}</p>
                <p className="text-muted">Scope: {t.scope}</p>
              </div>
              <span className="rounded-full bg-cream border border-line px-3 py-0.5 font-semibold text-muted uppercase">
                {t.state}
              </span>
            </div>
          ))}
        </div>
      </div>
    </PortalShell>
  );
}
