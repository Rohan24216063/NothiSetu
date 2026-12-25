"use client";

import Link from "next/link";

import { PortalShell } from "@/components/layout/portal-shell";
import { useLanguage } from "@/lib/i18n/language-provider";
import { usePortal } from "@/lib/portal-context";

export default function CitizenDashboardPage() {
  const { locale } = useLanguage();
  const { db, session } = usePortal();
  const isBn = locale === "bn";

  const citizen = db.citizens.find((c) => c.citizenId === session?.userId);
  const docs = db.documents.filter((d) => d.citizenId === session?.userId);
  const family = db.family.filter((f) => f.citizenId === session?.userId);
  const mismatches = db.mismatches.filter((m) => m.citizenId === session?.userId);
  const cases = db.cases.filter((c) => c.citizenId === session?.userId);
  const unread = db.notifications.filter(
    (n) => n.recipientRole === "citizen" && n.recipientId === session?.userId && !n.read,
  ).length;

  const cards = [
    { href: "/dashboard/documents", labelBn: "সংযুক্ত নথি", labelEn: "Linked Documents", count: docs.length },
    { href: "/dashboard/family", labelBn: "পরিবারের সদস্য", labelEn: "Family Members", count: family.length },
    { href: "/dashboard/verification", labelBn: "শনাক্তকৃত অসংগতি", labelEn: "Mismatches", count: mismatches.length },
    { href: "/dashboard/applications", labelBn: "চলমান আবেদন", labelEn: "Applications", count: cases.length },
    { href: "/dashboard/notifications", labelBn: "অপঠিত বার্তা", labelEn: "Unread Alerts", count: unread },
  ];

  return (
    <PortalShell
      role="citizen"
      titleBn={`স্বাগতম, ${citizen?.nameBn ?? ""}`}
      titleEn={`Welcome, ${citizen?.nameEn ?? ""}`}
      breadcrumbBn="নাগরিক পোর্টাল / ড্যাশবোর্ড"
      breadcrumbEn="Citizen Portal / Dashboard"
      primaryAction={
        <Link
          href="/dashboard/applications/new"
          className="rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
        >
          {isBn ? "+ নতুন আবেদন" : "+ New Application"}
        </Link>
      }
    >
      <div className="space-y-6">
        {/* Masked Identity Summary */}
        <div className="rounded-[var(--radius-card)] border border-line bg-paper p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-muted">
              {isBn ? "পরিচয় সারসংক্ষেপ (Read-Only)" : "Identity Summary (Read-Only)"}
            </p>
            <p className="mt-1 text-base font-bold text-ink">
              BRN: {citizen?.maskedBrn} · NID: {citizen?.maskedNid ?? (isBn ? "নেই" : "None")} ·{" "}
              {isBn ? "মোবাইল:" : "Mobile:"} {citizen?.maskedMobile}
            </p>
          </div>
          <Link
            href="/dashboard/profile"
            className="text-xs font-semibold text-brand hover:underline"
          >
            {isBn ? "পূর্ণ প্রোফাইল দেখুন →" : "View Full Profile →"}
          </Link>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {cards.map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className="rounded-[var(--radius-card)] border border-line bg-paper p-4 hover:border-brand transition-colors"
            >
              <p className="text-xs text-muted">{isBn ? card.labelBn : card.labelEn}</p>
              <p className="mt-2 text-2xl font-bold text-ink">{card.count}</p>
            </Link>
          ))}
        </div>

        {/* Priority Mismatches + Recent Cases */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-[var(--radius-card)] border border-line bg-paper p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-ink">
                {isBn ? "অগ্রাধিকারমূলক অসংগতি" : "Priority Mismatches"}
              </h2>
              <Link href="/dashboard/verification" className="text-xs font-semibold text-brand hover:underline">
                {isBn ? "সব দেখুন" : "View all"}
              </Link>
            </div>
            {mismatches.length === 0 ? (
              <p className="text-sm text-muted">
                {isBn ? "কোনো অসংগতি পাওয়া যায়নি।" : "No mismatches detected."}
              </p>
            ) : (
              <div className="space-y-3">
                {mismatches.map((m) => (
                  <Link
                    key={m.id}
                    href={`/dashboard/verification/${m.id}`}
                    className="block rounded-xl border border-line bg-cream p-3.5 hover:border-brand"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-ink">
                        {isBn ? m.fieldLabelBn : m.fieldLabelEn}
                      </p>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          m.category === "critical"
                            ? "bg-danger-soft text-danger"
                            : "bg-warn-soft text-warn"
                        }`}
                      >
                        {m.category.toUpperCase()}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      {m.sourceValue} ≠ {m.targetValue}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-[var(--radius-card)] border border-line bg-paper p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-ink">
                {isBn ? "সাম্প্রতিক আবেদনসমূহ" : "Recent Applications"}
              </h2>
              <Link href="/dashboard/applications" className="text-xs font-semibold text-brand hover:underline">
                {isBn ? "সব দেখুন" : "View all"}
              </Link>
            </div>
            {cases.length === 0 ? (
              <p className="text-sm text-muted">
                {isBn ? "এখনো কোনো আবেদন নেই।" : "No applications yet."}
              </p>
            ) : (
              <div className="space-y-3">
                {cases.map((c) => (
                  <Link
                    key={c.id}
                    href={`/dashboard/applications/${c.id}`}
                    className="block rounded-xl border border-line bg-cream p-3.5 hover:border-brand"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-ink">
                        {c.id} · {c.targetField}
                      </p>
                      <span className="rounded-full bg-info-soft px-2.5 py-0.5 text-[11px] font-semibold text-info">
                        {c.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      {c.currentRawValue} → {c.proposedValue}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
