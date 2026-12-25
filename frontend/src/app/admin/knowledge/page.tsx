"use client";

import { PortalShell } from "@/components/layout/portal-shell";
import { useLanguage } from "@/lib/i18n/language-provider";
import { usePortal } from "@/lib/portal-context";

export default function AdminKnowledgePage() {
  const { locale } = useLanguage();
  const { db, updateDb } = usePortal();
  const isBn = locale === "bn";

  const cycleState = (id: string) => {
    updateDb((prev) => ({
      ...prev,
      knowledge: prev.knowledge.map((k) =>
        k.id === id
          ? { ...k, state: k.state === "published" ? "archived" : "published" }
          : k,
      ),
    }));
  };

  return (
    <PortalShell
      role="admin"
      titleBn="নলেজ বেস ও RAG সোর্স ব্যবস্থাপনা"
      titleEn="Knowledge Base & RAG Source Management"
      breadcrumbBn="অ্যাডমিন পোর্টাল / নলেজ বেস"
      breadcrumbEn="Admin Portal / Knowledge Base"
    >
      <div className="space-y-5">
        <div className="rounded-xl bg-info-soft/50 px-4 py-2.5 text-xs text-ink">
          {isBn
            ? "RAG ইনডেক্সিং বর্তমানে পরিকল্পিত (Planned); কেবল পর্যালোচিত (Reviewed/Published) সূত্রই সেতু AI ব্যবহার করে।"
            : "RAG indexing is currently Planned; only reviewed/published sources are available to Setu AI."}
        </div>

        <div className="space-y-3">
          {db.knowledge.map((k) => (
            <div key={k.id} className="rounded-[var(--radius-card)] border border-line bg-paper p-5 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <p className="text-sm font-bold text-ink">{isBn ? k.titleBn : k.titleEn}</p>
                <p className="text-muted">{k.authority} · {k.version} · {k.updatedAt}</p>
                <p className="mt-1 text-ink">{isBn ? k.excerptBn : k.excerptEn}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-brand-soft px-3 py-0.5 font-semibold text-brand-dark uppercase">
                  {k.state}
                </span>
                <button
                  type="button"
                  onClick={() => cycleState(k.id)}
                  className="rounded-full border border-line-strong px-3 py-1 font-semibold hover:bg-brand-soft"
                >
                  {k.state === "published" ? (isBn ? "আর্কাইভ" : "Archive") : isBn ? "প্রকাশ করুন" : "Publish"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </PortalShell>
  );
}
