"use client";

import Link from "next/link";
import { useState } from "react";

import { PortalShell } from "@/components/layout/portal-shell";
import { useLanguage } from "@/lib/i18n/language-provider";
import { usePortal } from "@/lib/portal-context";

export default function CitizenVerificationPage() {
  const { locale } = useLanguage();
  const { db, session } = usePortal();
  const isBn = locale === "bn";

  const [categoryFilter, setCategoryFilter] = useState("all");
  const [lastRun, setLastRun] = useState("2026-12-25 10:15");
  const [running, setRunning] = useState(false);

  const mismatches = db.mismatches.filter((m) => m.citizenId === session?.userId);
  const filtered = mismatches.filter((m) =>
    categoryFilter === "all" ? true : m.category === categoryFilter,
  );

  const handleRunComparison = () => {
    setRunning(true);
    setTimeout(() => {
      setLastRun(new Date().toISOString().slice(0, 16).replace("T", " "));
      setRunning(false);
    }, 350);
  };

  return (
    <PortalShell
      role="citizen"
      titleBn="নথি যাচাই ও অসংগতি তুলনা"
      titleEn="Document Verification & Mismatches"
      breadcrumbBn="নাগরিক পোর্টাল / নথি যাচাই"
      breadcrumbEn="Citizen Portal / Verification"
      primaryAction={
        <button
          type="button"
          disabled={running}
          onClick={handleRunComparison}
          className="rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {running
            ? isBn
              ? "তুলনা চলছে..."
              : "Comparing..."
            : isBn
              ? "পুনরায় তুলনা চালান"
              : "Run Comparison"}
        </button>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-paper p-4 text-xs">
          <p className="text-muted">
            {isBn ? "সর্বশেষ তুলনা:" : "Last compared:"}{" "}
            <strong className="text-ink">{lastRun}</strong> (Comparison Service: Mock)
          </p>
          <select
            aria-label={isBn ? "অসংগতির শ্রেণি" : "Mismatch Category"}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-lg border border-line-strong bg-cream px-3 py-1.5 text-xs text-ink"
          >
            <option value="all">{isBn ? "সব শ্রেণি" : "All Categories"}</option>
            <option value="spelling">{isBn ? "বানানগত (Spelling)" : "Spelling"}</option>
            <option value="critical">{isBn ? "গুরুতর (Critical)" : "Critical"}</option>
            <option value="unresolved">{isBn ? "অমীমাংসিত (Unresolved)" : "Unresolved"}</option>
          </select>
        </div>

        <div className="space-y-3">
          {filtered.map((m) => (
            <Link
              key={m.id}
              href={`/dashboard/verification/${m.id}`}
              className="block rounded-[var(--radius-card)] border border-line bg-paper p-5 hover:border-brand transition-colors"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-ink">
                  {isBn ? m.fieldLabelBn : m.fieldLabelEn} ({m.sourceDocType.toUpperCase()} vs{" "}
                  {m.targetDocType.toUpperCase()})
                </h2>
                <span
                  className={`rounded-full px-3 py-0.5 text-xs font-semibold ${
                    m.category === "critical"
                      ? "bg-danger-soft text-danger"
                      : "bg-warn-soft text-warn"
                  }`}
                >
                  {m.category.toUpperCase()}
                </span>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 text-xs">
                <div className="rounded-xl bg-cream p-3">
                  <p className="text-muted">{m.sourceDocId} ({m.sourceDocType.toUpperCase()})</p>
                  <p className="mt-0.5 font-bold text-ink">{m.sourceValue}</p>
                </div>
                <div className="rounded-xl bg-cream p-3">
                  <p className="text-muted">{m.targetDocId} ({m.targetDocType.toUpperCase()})</p>
                  <p className="mt-0.5 font-bold text-ink">{m.targetValue}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </PortalShell>
  );
}
