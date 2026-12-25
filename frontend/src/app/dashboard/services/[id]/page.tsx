"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

import { PortalShell } from "@/components/layout/portal-shell";
import { useLanguage } from "@/lib/i18n/language-provider";
import { SERVICE_DETAILS } from "@/lib/mock-store";
import { usePortal } from "@/lib/portal-context";
import type { DocumentType } from "@/lib/types";

export default function CitizenServiceDetailPage() {
  const params = useParams<{ id: string }>();
  const { locale } = useLanguage();
  const { db, session } = usePortal();
  const isBn = locale === "bn";

  const info = SERVICE_DETAILS[params.id as DocumentType];
  if (!info) {
    return (
      <PortalShell role="citizen" titleBn="সেবা পাওয়া যায়নি (404)" titleEn="Service Not Found (404)">
        <Link href="/dashboard/services" className="text-sm font-semibold text-brand hover:underline">
          ← {isBn ? "সেবাসমূহে ফিরুন" : "Back to Services"}
        </Link>
      </PortalShell>
    );
  }

  const linkedDoc = db.documents.find(
    (d) => d.citizenId === session?.userId && d.type === info.id,
  );

  return (
    <PortalShell
      role="citizen"
      titleBn={info.titleBn}
      titleEn={info.titleEn}
      breadcrumbBn="নাগরিক পোর্টাল / সেবাসমূহ / বিস্তারিত"
      breadcrumbEn="Citizen Portal / Services / Detail"
      primaryAction={
        <Link
          href={`/dashboard/applications/new?serviceId=${info.id}`}
          className="rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
        >
          {isBn ? "খসড়া আবেদন শুরু করুন" : "Start Draft Application"}
        </Link>
      }
    >
      <div className="space-y-6">
        <div className="rounded-[var(--radius-card)] border border-line bg-paper p-6 space-y-4">
          <p className="text-sm text-muted">{isBn ? info.purposeBn : info.purposeEn}</p>

          <div className="rounded-xl bg-cream p-4 text-xs">
            <p className="font-semibold text-ink">
              {isBn ? "আপনার সংযুক্ত নথি:" : "Your Linked Record:"}
            </p>
            {linkedDoc ? (
              <p className="mt-1 text-brand font-semibold">
                {linkedDoc.id} ({linkedDoc.maskedNumber}) — v{linkedDoc.version} · {linkedDoc.status}
              </p>
            ) : (
              <p className="mt-1 text-muted">
                {isBn ? "এই ধরনের কোনো নথি বর্তমানে যুক্ত নেই।" : "No record of this type currently linked."}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 text-sm">
            <div>
              <h2 className="font-bold text-ink mb-2">{isBn ? "প্রমাণ চেকলিস্ট" : "Evidence Checklist"}</h2>
              <ul className="list-disc list-inside space-y-1 text-xs text-muted">
                {(isBn ? info.requiredEvidenceBn : info.requiredEvidenceEn).map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="font-bold text-ink mb-2">{isBn ? "পর্যালোচিত নির্দেশনা" : "Reviewed Guidance"}</h2>
              <ul className="list-disc list-inside space-y-1 text-xs text-muted">
                {(isBn ? info.guidanceBn : info.guidanceEn).map((g) => (
                  <li key={g}>{g}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/dashboard/assistant"
              className="rounded-full border border-line-strong px-4 py-2 text-xs font-semibold text-ink hover:bg-brand-soft"
            >
              {isBn ? "সেতু AI-কে জিজ্ঞাসা করুন" : "Ask Setu AI"}
            </Link>
            <Link
              href={`/dashboard/applications/new?serviceId=${info.id}`}
              className="rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
            >
              {isBn ? "খসড়া তৈরি করুন" : "Create Draft"}
            </Link>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
