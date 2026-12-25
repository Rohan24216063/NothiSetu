"use client";

import Link from "next/link";
import { useState } from "react";

import { PortalShell } from "@/components/layout/portal-shell";
import { useLanguage } from "@/lib/i18n/language-provider";
import { SERVICE_DETAILS } from "@/lib/mock-store";
import { usePortal } from "@/lib/portal-context";
import type { DocumentType } from "@/lib/types";

const TYPES: DocumentType[] = ["birth", "nid", "ssc", "hsc", "passport", "marriage"];

export default function CitizenServicesPage() {
  const { locale } = useLanguage();
  const { db, session } = usePortal();
  const isBn = locale === "bn";
  const [search, setSearch] = useState("");

  const userDocs = db.documents.filter((d) => d.citizenId === session?.userId);
  const items = TYPES.map((t) => SERVICE_DETAILS[t]).filter((s) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return s.titleBn.toLowerCase().includes(q) || s.titleEn.toLowerCase().includes(q);
  });

  return (
    <PortalShell
      role="citizen"
      titleBn="সেবাসমূহ"
      titleEn="Services"
      breadcrumbBn="নাগরিক পোর্টাল / সেবাসমূহ"
      breadcrumbEn="Citizen Portal / Services"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isBn ? "সেবা খুঁজুন..." : "Search services..."}
            className="rounded-xl border border-line-strong bg-paper px-3.5 py-2 text-sm text-ink min-w-[220px]"
          />
          {search && (
            <button type="button" onClick={() => setSearch("")} className="text-xs font-semibold text-brand">
              {isBn ? "রিসেট" : "Clear"}
            </button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((service) => {
            const hasDoc = userDocs.some((d) => d.type === service.id);
            return (
              <Link
                key={service.id}
                href={`/dashboard/services/${service.id}`}
                className="rounded-[var(--radius-card)] border border-line bg-paper p-5 hover:border-brand transition-colors flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase text-brand">{service.id}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        hasDoc
                          ? "bg-brand-soft text-brand-dark"
                          : "bg-cream text-muted border border-line"
                      }`}
                    >
                      {hasDoc
                        ? isBn
                          ? "নথি যুক্ত আছে"
                          : "Record Linked"
                        : isBn
                          ? "নথি অনুপস্থিত"
                          : "No Record"}
                    </span>
                  </div>
                  <h2 className="mt-2 text-base font-bold text-ink">
                    {isBn ? service.titleBn : service.titleEn}
                  </h2>
                  <p className="mt-1.5 text-xs text-muted line-clamp-3">
                    {isBn ? service.purposeBn : service.purposeEn}
                  </p>
                </div>
                <span className="text-xs font-semibold text-brand">
                  {isBn ? "বিস্তারিত দেখুন →" : "View Details →"}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </PortalShell>
  );
}
