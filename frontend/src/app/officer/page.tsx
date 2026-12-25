"use client";

import Link from "next/link";

import { PortalShell } from "@/components/layout/portal-shell";
import { useLanguage } from "@/lib/i18n/language-provider";
import { usePortal } from "@/lib/portal-context";

export default function OfficerDashboardPage() {
  const { locale } = useLanguage();
  const { db, session, updateDb } = usePortal();
  const isBn = locale === "bn";

  const assigned = db.cases.filter(
    (c) => c.status !== "DRAFT" && c.assignedOfficerId === session?.userId,
  );
  const pendingReview = assigned.filter((c) => c.status === "SUBMITTED" || c.status === "UNDER_REVIEW").length;
  const evidenceWaiting = assigned.filter((c) => c.status === "EVIDENCE_REQUESTED").length;
  const completed = assigned.filter((c) => c.status === "APPROVED" || c.status === "REJECTED").length;

  const notifications = db.notifications.filter(
    (n) => n.recipientRole === "officer" && n.recipientId === session?.userId,
  );
  const staff = db.staff.find((s) => s.id === session?.userId);

  const markRead = (id: string) => {
    updateDb((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  return (
    <PortalShell
      role="officer"
      titleBn="কর্মকর্তা ড্যাশবোর্ড"
      titleEn="Officer Dashboard"
      breadcrumbBn="কর্মকর্তা পোর্টাল / ড্যাশবোর্ড"
      breadcrumbEn="Officer Portal / Dashboard"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { labelBn: "নির্ধারিত আবেদন", labelEn: "Assigned Cases", value: assigned.length, href: "/officer/cases" },
            { labelBn: "পর্যালোচনা অপেক্ষমাণ", labelEn: "Pending Review", value: pendingReview, href: "/officer/cases" },
            { labelBn: "প্রমাণ অপেক্ষমাণ", labelEn: "Evidence Waiting", value: evidenceWaiting, href: "/officer/cases" },
            { labelBn: "সম্পন্ন সিদ্ধান্ত", labelEn: "Completed", value: completed, href: "/officer/history" },
          ].map((stat) => (
            <Link
              key={stat.labelEn}
              href={stat.href}
              className="rounded-[var(--radius-card)] border border-line bg-paper p-5 hover:border-brand"
            >
              <p className="text-xs text-muted">{isBn ? stat.labelBn : stat.labelEn}</p>
              <p className="mt-2 text-2xl font-bold text-ink">{stat.value}</p>
            </Link>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Recent Assigned Cases */}
          <div className="rounded-[var(--radius-card)] border border-line bg-paper p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-ink">
                {isBn ? "সাম্প্রতিক নির্ধারিত আবেদন" : "Recent Assigned Cases"}
              </h2>
              <Link href="/officer/cases" className="text-xs font-semibold text-brand hover:underline">
                {isBn ? "সব দেখুন" : "View all"}
              </Link>
            </div>
            <div className="space-y-3">
              {assigned.map((c) => (
                <Link
                  key={c.id}
                  href={`/officer/cases/${c.id}`}
                  className="block rounded-xl border border-line bg-cream p-3.5 hover:border-brand"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-ink">{c.id} · {c.targetField}</p>
                    <span className="rounded-full bg-info-soft px-2.5 py-0.5 text-[11px] font-semibold text-info">
                      {c.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    {c.applicantName} ({c.applicantMaskedId})
                  </p>
                </Link>
              ))}
            </div>
          </div>

          {/* Notifications + Profile Panel (পেজ 18 ও 19) */}
          <div className="space-y-5">
            <div className="rounded-[var(--radius-card)] border border-line bg-paper p-5">
              <h2 className="text-base font-bold text-ink mb-3">
                {isBn ? "নোটিফিকেশন" : "Notifications"}
              </h2>
              {notifications.length === 0 ? (
                <p className="text-xs text-muted">{isBn ? "কোনো বার্তা নেই।" : "No notifications."}</p>
              ) : (
                <div className="space-y-2">
                  {notifications.map((n) => (
                    <div key={n.id} className="rounded-xl bg-cream p-3 text-xs flex items-center justify-between gap-2">
                      <div>
                        <p className="font-bold text-ink">{isBn ? n.titleBn : n.titleEn}</p>
                        <p className="text-muted">{isBn ? n.bodyBn : n.bodyEn}</p>
                      </div>
                      {!n.read && (
                        <button
                          type="button"
                          onClick={() => markRead(n.id)}
                          className="rounded-full border border-line-strong px-2.5 py-1 text-[11px] font-semibold"
                        >
                          {isBn ? "পঠিত" : "Read"}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-[var(--radius-card)] border border-line bg-paper p-5 text-xs space-y-1.5">
              <h2 className="text-sm font-bold text-ink">{isBn ? "কর্মকর্তা প্রোফাইল (Read-Only)" : "Officer Profile (Read-Only)"}</h2>
              <p><strong>{isBn ? "নাম:" : "Name:"}</strong> {isBn ? staff?.nameBn : staff?.nameEn}</p>
              <p><strong>{isBn ? "আইডি:" : "Staff ID:"}</strong> {staff?.staffId}</p>
              <p><strong>{isBn ? "শাখা:" : "Department:"}</strong> {isBn ? staff?.departmentBn : staff?.departmentEn}</p>
              <p><strong>{isBn ? "ভূমিকা:" : "Role:"}</strong> OFFICER</p>
            </div>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
