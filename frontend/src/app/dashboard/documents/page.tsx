"use client";

import Link from "next/link";
import { useState } from "react";

import { PortalShell } from "@/components/layout/portal-shell";
import { useLanguage } from "@/lib/i18n/language-provider";
import { usePortal } from "@/lib/portal-context";
import type { DocumentType } from "@/lib/types";

const ALL_TYPES: DocumentType[] = ["birth", "nid", "ssc", "hsc", "passport", "marriage"];

export default function CitizenDocumentsPage() {
  const { locale } = useLanguage();
  const { db, session } = usePortal();
  const isBn = locale === "bn";

  const [filterType, setFilterType] = useState<string>("all");
  const [search, setSearch] = useState("");

  const docs = db.documents.filter((d) => d.citizenId === session?.userId);
  const filtered = docs.filter((d) => {
    if (filterType !== "all" && d.type !== filterType) return false;
    if (search && !d.issuer.toLowerCase().includes(search.toLowerCase()) && !d.maskedNumber.includes(search)) {
      return false;
    }
    return true;
  });

  const absentTypes = ALL_TYPES.filter((t) => !docs.some((d) => d.type === t));

  return (
    <PortalShell
      role="citizen"
      titleBn="আমার নথিসমূহ"
      titleEn="My Documents"
      breadcrumbBn="নাগরিক পোর্টাল / নথিসমূহ"
      breadcrumbEn="Citizen Portal / Documents"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isBn ? "নথি বা ইস্যুকারী খুঁজুন..." : "Search document or issuer..."}
            className="rounded-xl border border-line-strong bg-paper px-3.5 py-2 text-sm text-ink min-w-[220px]"
          />
          <select
            aria-label={isBn ? "নথির ধরন" : "Document Type"}
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="rounded-xl border border-line-strong bg-paper px-3.5 py-2 text-sm text-ink"
          >
            <option value="all">{isBn ? "সব ধরন" : "All Types"}</option>
            {ALL_TYPES.map((t) => (
              <option key={t} value={t}>
                {t.toUpperCase()}
              </option>
            ))}
          </select>
          {(filterType !== "all" || search) && (
            <button
              type="button"
              onClick={() => {
                setFilterType("all");
                setSearch("");
              }}
              className="text-xs font-semibold text-brand hover:underline"
            >
              {isBn ? "ফিল্টার রিসেট" : "Reset filters"}
            </button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((doc) => (
            <Link
              key={doc.id}
              href={`/dashboard/documents/${doc.id}`}
              className="rounded-[var(--radius-card)] border border-line bg-paper p-5 hover:border-brand transition-colors flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-bold text-brand-dark uppercase">
                    {doc.type}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      doc.status === "consistent"
                        ? "bg-brand-soft text-brand-dark"
                        : doc.status === "critical"
                          ? "bg-danger-soft text-danger"
                          : "bg-warn-soft text-warn"
                    }`}
                  >
                    {doc.status}
                  </span>
                </div>
                <p className="mt-3 text-base font-bold text-ink">{doc.maskedNumber}</p>
                <p className="mt-1 text-xs text-muted">{doc.issuer}</p>
              </div>
              <div className="flex items-center justify-between text-xs text-muted border-t border-line pt-3">
                <span>v{doc.version}</span>
                <span>{doc.issueDate}</span>
              </div>
            </Link>
          ))}
        </div>

        {absentTypes.length > 0 && (
          <div className="rounded-[var(--radius-card)] border border-dashed border-line-strong bg-paper/60 p-5">
            <h2 className="text-sm font-bold text-ink">
              {isBn ? "অনুপস্থিত ঐচ্ছিক নথির ধরন" : "Absent Optional Document Types"}
            </h2>
            <p className="mt-1 text-xs text-muted">
              {isBn
                ? "এই নথিগুলো আপনার রেজিস্ট্রিতে যুক্ত নেই (ড্রাইভিং লাইসেন্স নথিসেতুর আওতার বাইরে)।"
                : "These optional documents are not present in your registry (Driving Licence is out of scope)."}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {absentTypes.map((t) => (
                <span key={t} className="rounded-full border border-line px-3 py-1 text-xs font-semibold text-muted uppercase">
                  {t} — {isBn ? "অনুপস্থিত" : "Absent"}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </PortalShell>
  );
}
