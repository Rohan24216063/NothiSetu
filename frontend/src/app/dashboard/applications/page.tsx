"use client";

import Link from "next/link";
import { useState } from "react";

import { PortalShell } from "@/components/layout/portal-shell";
import { useLanguage } from "@/lib/i18n/language-provider";
import { usePortal } from "@/lib/portal-context";

export default function CitizenApplicationsPage() {
  const { locale } = useLanguage();
  const { db, session } = usePortal();
  const isBn = locale === "bn";

  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");

  const cases = db.cases.filter((c) => c.citizenId === session?.userId);
  const filtered = cases.filter((c) => {
    if (statusFilter !== "all" && c.status !== statusFilter) return false;
    if (search && !c.id.toLowerCase().includes(search.toLowerCase()) && !c.targetField.includes(search)) {
      return false;
    }
    return true;
  });

  return (
    <PortalShell
      role="citizen"
      titleBn="আমার আবেদনসমূহ"
      titleEn="My Applications"
      breadcrumbBn="নাগরিক পোর্টাল / আবেদনসমূহ"
      breadcrumbEn="Citizen Portal / Applications"
      primaryAction={
        <Link
          href="/dashboard/applications/new"
          className="rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
        >
          {isBn ? "+ নতুন আবেদন" : "+ New Application"}
        </Link>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-wrap gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isBn ? "কেস আইডি বা ফিল্ড খুঁজুন..." : "Search case ID or field..."}
            className="rounded-xl border border-line-strong bg-paper px-3.5 py-2 text-sm min-w-[220px]"
          />
          <select
            aria-label={isBn ? "স্ট্যাটাস" : "Status"}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-line-strong bg-paper px-3.5 py-2 text-sm"
          >
            <option value="all">{isBn ? "সব স্ট্যাটাস" : "All Statuses"}</option>
            <option value="DRAFT">DRAFT</option>
            <option value="SUBMITTED">SUBMITTED</option>
            <option value="UNDER_REVIEW">UNDER_REVIEW</option>
            <option value="EVIDENCE_REQUESTED">EVIDENCE_REQUESTED</option>
            <option value="APPROVED">APPROVED</option>
            <option value="REJECTED">REJECTED</option>
          </select>
        </div>

        <div className="space-y-3">
          {filtered.length === 0 ? (
            <div className="rounded-[var(--radius-card)] border border-line bg-paper p-8 text-center text-sm text-muted">
              {isBn ? "কোনো আবেদন পাওয়া যায়নি।" : "No applications found."}
            </div>
          ) : (
            filtered.map((c) => (
              <Link
                key={c.id}
                href={`/dashboard/applications/${c.id}`}
                className="block rounded-[var(--radius-card)] border border-line bg-paper p-5 hover:border-brand transition-colors"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold text-ink">
                    {c.id} · {c.targetDocType.toUpperCase()} ({c.targetField})
                  </p>
                  <span className="rounded-full bg-info-soft px-3 py-0.5 text-xs font-semibold text-info">
                    {c.status}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-muted">
                  {c.currentRawValue} → <strong className="text-ink">{c.proposedValue}</strong>
                </p>
                <p className="mt-2 text-[11px] text-muted">
                  {isBn ? "হালনাগাদ:" : "Updated:"} {c.updatedAt} · v{c.version}
                </p>
              </Link>
            ))
          )}
        </div>
      </div>
    </PortalShell>
  );
}
