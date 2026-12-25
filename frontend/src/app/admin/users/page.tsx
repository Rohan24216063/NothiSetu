"use client";

import { useState } from "react";

import { PortalShell } from "@/components/layout/portal-shell";
import { useLanguage } from "@/lib/i18n/language-provider";
import { usePortal } from "@/lib/portal-context";

export default function AdminUsersPage() {
  const { locale } = useLanguage();
  const { db, updateDb } = usePortal();
  const isBn = locale === "bn";

  const [tab, setTab] = useState<"citizens" | "staff">("citizens");

  const toggleCitizenStatus = (citizenId: string) => {
    updateDb((prev) => ({
      ...prev,
      citizens: prev.citizens.map((c) =>
        c.citizenId === citizenId
          ? { ...c, status: c.status === "active" ? "suspended" : "active" }
          : c,
      ),
      auditLogs: [
        {
          id: `AUD-${Date.now()}`,
          actorRole: "admin",
          actorId: "ADM-001",
          action: "ACCOUNT_STATUS_CHANGED",
          resourceRef: citizenId,
          timestamp: new Date().toISOString().slice(0, 16).replace("T", " "),
          outcome: "success",
          summaryBn: `${citizenId} অ্যাকাউন্টের অবস্থা পরিবর্তন করা হয়েছে।`,
          summaryEn: `Changed account status for ${citizenId}.`,
        },
        ...prev.auditLogs,
      ],
    }));
  };

  return (
    <PortalShell
      role="admin"
      titleBn="নাগরিক ও কর্মকর্তা ব্যবস্থাপনা"
      titleEn="Citizen & Officer Management"
      breadcrumbBn="অ্যাডমিন পোর্টাল / ব্যবহারকারী"
      breadcrumbEn="Admin Portal / Users"
    >
      <div className="space-y-5">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("citizens")}
            className={`rounded-full px-4 py-2 text-xs font-semibold ${tab === "citizens" ? "bg-brand text-white" : "border border-line-strong bg-paper"}`}
          >
            {isBn ? "নাগরিক অ্যাকাউন্ট" : "Citizen Accounts"}
          </button>
          <button
            type="button"
            onClick={() => setTab("staff")}
            className={`rounded-full px-4 py-2 text-xs font-semibold ${tab === "staff" ? "bg-brand text-white" : "border border-line-strong bg-paper"}`}
          >
            {isBn ? "কর্মকর্তা তালিকা" : "Officers"}
          </button>
        </div>

        {tab === "citizens" ? (
          <div className="space-y-3">
            {db.citizens.map((c) => (
              <div key={c.id} className="rounded-[var(--radius-card)] border border-line bg-paper p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <p className="text-sm font-bold text-ink">{isBn ? c.nameBn : c.nameEn} ({c.citizenId})</p>
                  <p className="text-muted">BRN: {c.maskedBrn} · NID: {c.maskedNid ?? "—"} · Mobile: {c.maskedMobile}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-2.5 py-0.5 font-semibold ${c.status === "active" ? "bg-brand-soft text-brand-dark" : "bg-danger-soft text-danger"}`}>
                    {c.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleCitizenStatus(c.citizenId)}
                    className="rounded-full border border-line-strong px-3 py-1 font-semibold hover:bg-brand-soft"
                  >
                    {c.status === "active" ? (isBn ? "স্থগিত করুন" : "Suspend") : isBn ? "সক্রিয় করুন" : "Reactivate"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {db.staff.map((s) => (
              <div key={s.id} className="rounded-[var(--radius-card)] border border-line bg-paper p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <p className="text-sm font-bold text-ink">{isBn ? s.nameBn : s.nameEn} ({s.staffId})</p>
                  <p className="text-muted">{isBn ? s.departmentBn : s.departmentEn}</p>
                </div>
                <span className="rounded-full bg-info-soft px-3 py-0.5 font-semibold text-info uppercase">
                  {s.role} · {s.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </PortalShell>
  );
}
