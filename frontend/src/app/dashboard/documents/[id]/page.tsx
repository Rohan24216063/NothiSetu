"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";

import { PortalShell } from "@/components/layout/portal-shell";
import { useLanguage } from "@/lib/i18n/language-provider";
import { usePortal } from "@/lib/portal-context";

export default function CitizenDocumentDetailPage() {
  const params = useParams<{ id: string }>();
  const { locale } = useLanguage();
  const { db, session } = usePortal();
  const isBn = locale === "bn";

  const doc = db.documents.find(
    (d) => d.id === params.id && d.citizenId === session?.userId,
  );
  const [selectedVersion, setSelectedVersion] = useState<number>(doc?.version ?? 1);

  if (!doc) {
    return (
      <PortalShell
        role="citizen"
        titleBn="নথি পাওয়া যায়নি (404)"
        titleEn="Document Not Found (404)"
      >
        <p className="text-sm text-muted">
          {isBn
            ? "এই নথিটি বিদ্যমান নয় বা আপনার প্রবেশাধিকার নেই।"
            : "This document does not exist or you do not have access."}
        </p>
        <Link href="/dashboard/documents" className="mt-4 inline-flex text-sm font-semibold text-brand hover:underline">
          ← {isBn ? "নথির তালিকায় ফিরুন" : "Back to Documents"}
        </Link>
      </PortalShell>
    );
  }

  const relatedMismatches = db.mismatches.filter(
    (m) => m.sourceDocId === doc.id || m.targetDocId === doc.id,
  );

  return (
    <PortalShell
      role="citizen"
      titleBn={`${doc.type.toUpperCase()} — ${doc.maskedNumber}`}
      titleEn={`${doc.type.toUpperCase()} — ${doc.maskedNumber}`}
      breadcrumbBn="নাগরিক পোর্টাল / নথিসমূহ / বিস্তারিত"
      breadcrumbEn="Citizen Portal / Documents / Detail"
      primaryAction={
        <Link
          href={`/dashboard/applications/new?docId=${doc.id}`}
          className="rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
        >
          {isBn ? "সংশোধনের খসড়া তৈরি" : "Create Correction Draft"}
        </Link>
      }
    >
      <div className="space-y-6">
        <div className="rounded-[var(--radius-card)] border border-line bg-paper p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <p className="text-xs text-muted">{doc.issuer}</p>
              <p className="text-sm font-semibold text-ink">
                {isBn ? "ইস্যু তারিখ:" : "Issue Date:"} {doc.issueDate} · v{doc.version} (Read-Only)
              </p>
            </div>
            <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-dark">
              {doc.status}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {Object.entries(doc.fields).map(([key, value]) => (
              <div key={key} className="rounded-xl border border-line bg-cream p-3.5">
                <p className="text-xs text-muted">{key}</p>
                <p className="mt-0.5 text-sm font-bold text-ink">{value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Version History */}
        <div className="rounded-[var(--radius-card)] border border-line bg-paper p-6">
          <h2 className="text-base font-bold text-ink mb-3">
            {isBn ? "সংস্করণের ইতিহাস (Immutable)" : "Version History (Immutable)"}
          </h2>
          <div className="flex flex-wrap gap-2 mb-4">
            {doc.versions.map((v) => (
              <button
                key={v.version}
                type="button"
                onClick={() => setSelectedVersion(v.version)}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  selectedVersion === v.version
                    ? "bg-brand text-white"
                    : "border border-line-strong text-ink"
                }`}
              >
                v{v.version} ({v.updatedAt})
              </button>
            ))}
          </div>
          {doc.versions
            .filter((v) => v.version === selectedVersion)
            .map((v) => (
              <div key={v.version} className="rounded-xl bg-cream p-4 text-xs space-y-1.5">
                <p className="font-semibold text-ink">
                  {isBn ? "হালনাগাদকারী:" : "Updated by:"} {v.updatedBy}
                  {v.decisionRef ? ` · Ref: ${v.decisionRef}` : ""}
                </p>
                {v.changes.length === 0 ? (
                  <p className="text-muted">
                    {isBn ? "প্রাথমিক রেজিস্ট্রি সংস্করণ।" : "Initial registry version."}
                  </p>
                ) : (
                  v.changes.map((ch, idx) => (
                    <p key={idx} className="text-ink">
                      <strong>{ch.field}:</strong> <span className="line-through text-danger">{ch.oldValue}</span> →{" "}
                      <span className="font-bold text-brand">{ch.newValue}</span>
                    </p>
                  ))
                )}
              </div>
            ))}
        </div>

        {/* Related Mismatches */}
        {relatedMismatches.length > 0 && (
          <div className="rounded-[var(--radius-card)] border border-line bg-paper p-6">
            <h2 className="text-base font-bold text-ink mb-3">
              {isBn ? "সংশ্লিষ্ট অসংগতি" : "Related Mismatches"}
            </h2>
            <div className="space-y-2">
              {relatedMismatches.map((m) => (
                <Link
                  key={m.id}
                  href={`/dashboard/verification/${m.id}`}
                  className="flex items-center justify-between rounded-xl border border-line bg-cream p-3.5 hover:border-brand"
                >
                  <span className="text-sm font-semibold text-ink">
                    {isBn ? m.fieldLabelBn : m.fieldLabelEn}: {m.sourceValue} ≠ {m.targetValue}
                  </span>
                  <span className="text-xs font-semibold text-brand">
                    {isBn ? "বিশ্লেষণ দেখুন →" : "Analyze →"}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </PortalShell>
  );
}
