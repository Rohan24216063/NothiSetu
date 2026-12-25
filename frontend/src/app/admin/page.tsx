"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { PortalShell } from "@/components/layout/portal-shell";
import { API_MODE, nothiSetuApi } from "@/lib/api/client";
import { useLanguage } from "@/lib/i18n/language-provider";
import { usePortal } from "@/lib/portal-context";

export default function AdminDashboardPage() {
  const { locale } = useLanguage();
  const { db } = usePortal();
  const isBn = locale === "bn";

  const [liveStats, setLiveStats] = useState<{
    expectedDatasetSize: number;
    actualCitizensCount: number;
    actualDocumentsCount: number;
    registeredAccountsCount: number;
    datasetReady: boolean;
  } | null>(null);
  const [liveError, setLiveError] = useState("");

  useEffect(() => {
    if (API_MODE !== "live") return;
    nothiSetuApi
      .getAdminDashboard()
      .then((data) => setLiveStats(data))
      .catch(() =>
        setLiveError(
          isBn
            ? "লাইভ অ্যাডমিন পরিসংখ্যান লোড করা যায়নি।"
            : "Failed to load live admin statistics.",
        ),
      );
  }, [isBn]);

  const stats =
    API_MODE === "live"
      ? [
          {
            labelBn: "প্রকৃত নাগরিক (PostgreSQL)",
            labelEn: "Actual Citizens (PostgreSQL)",
            value: liveStats ? String(liveStats.actualCitizensCount) : "—",
            href: "/admin/users",
          },
          {
            labelBn: "রেজিস্ট্রি নথি (PostgreSQL)",
            labelEn: "Registry Documents (PostgreSQL)",
            value: liveStats ? String(liveStats.actualDocumentsCount) : "—",
            href: "/admin/documents",
          },
          {
            labelBn: "নিবন্ধিত অ্যাকাউন্ট",
            labelEn: "Registered Accounts",
            value: liveStats ? String(liveStats.registeredAccountsCount) : "—",
            href: "/admin/users",
          },
          {
            labelBn: "ডেটাসেট স্ট্যাটাস",
            labelEn: "Dataset Ready",
            value: liveStats ? (liveStats.datasetReady ? "READY" : "INCOMPLETE") : "—",
            href: "/admin/settings",
          },
        ]
      : [
          { labelBn: "সিন্থেটিক নাগরিক (ডেমো)", labelEn: "Synthetic Citizens (Demo)", value: `5,000 (${db.citizens.length} active)`, href: "/admin/users" },
          { labelBn: "রেজিস্ট্রি নথি", labelEn: "Registry Documents", value: db.documents.length, href: "/admin/documents" },
          { labelBn: "জমা দেওয়া কেস", labelEn: "Submitted Cases", value: db.cases.filter((c) => c.status !== "DRAFT").length, href: "/admin/governance" },
          { labelBn: "অডিট ইভেন্ট", labelEn: "Audit Events", value: db.auditLogs.length, href: "/admin/audit" },
        ];

  return (
    <PortalShell
      role="admin"
      titleBn="সিস্টেম অ্যাডমিন ড্যাশবোর্ড"
      titleEn="System Admin Dashboard"
      breadcrumbBn="অ্যাডমিন পোর্টাল / ড্যাশবোর্ড"
      breadcrumbEn="Admin Portal / Dashboard"
    >
      <div className="space-y-6">
        {liveError && (
          <p role="alert" className="rounded-xl bg-danger-soft p-3 text-xs font-semibold text-danger">
            {liveError}
          </p>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((s) => (
            <Link key={s.labelEn} href={s.href} className="rounded-[var(--radius-card)] border border-line bg-paper p-5 hover:border-brand">
              <p className="text-xs text-muted">{isBn ? s.labelBn : s.labelEn}</p>
              <p className="mt-2 text-xl font-bold text-ink">{s.value}</p>
            </Link>
          ))}
        </div>

        <div className="rounded-[var(--radius-card)] border border-line bg-paper p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-ink">{isBn ? "সাম্প্রতিক অডিট লগ" : "Recent Audit Summary"}</h2>
            <Link href="/admin/audit" className="text-xs font-semibold text-brand hover:underline">
              {isBn ? "সব দেখুন" : "View all"}
            </Link>
          </div>
          <div className="space-y-2 text-xs">
            {db.auditLogs.slice(0, 5).map((log) => (
              <div key={log.id} className="rounded-xl bg-cream p-3 flex flex-wrap justify-between gap-2">
                <span><strong>{log.action}</strong> — {isBn ? log.summaryBn : log.summaryEn}</span>
                <span className="text-muted">{log.timestamp}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
