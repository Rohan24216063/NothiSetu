"use client";

import { useState } from "react";

import { PortalShell } from "@/components/layout/portal-shell";
import { useLanguage } from "@/lib/i18n/language-provider";
import { usePortal } from "@/lib/portal-context";

export default function AdminGovernancePage() {
  const { locale } = useLanguage();
  const { db, updateDb } = usePortal();
  const isBn = locale === "bn";
  const [msg, setMsg] = useState("");

  const submittedCases = db.cases.filter((c) => c.status !== "DRAFT");
  const officers = db.staff.filter((s) => s.role === "officer");

  const reassign = (caseId: string, officerId: string) => {
    const off = officers.find((o) => o.id === officerId);
    if (!off) return;
    updateDb((prev) => ({
      ...prev,
      cases: prev.cases.map((c) =>
        c.id === caseId
          ? { ...c, assignedOfficerId: off.id, assignedOfficerName: off.nameBn }
          : c,
      ),
      auditLogs: [
        {
          id: `AUD-${Date.now()}`,
          actorRole: "admin",
          actorId: "ADM-001",
          action: "CASE_REASSIGNED",
          resourceRef: caseId,
          timestamp: new Date().toISOString().slice(0, 16).replace("T", " "),
          outcome: "success",
          summaryBn: `${caseId} কর্মকর্তা ${off.nameBn}-কে পুনরায় বরাদ্দ করা হয়েছে।`,
          summaryEn: `Reassigned ${caseId} to ${off.nameEn}.`,
        },
        ...prev.auditLogs,
      ],
    }));
    setMsg(isBn ? `${caseId} পুনরায় বরাদ্দ হয়েছে (একই কেস আইডি অক্ষুণ্ণ)।` : `${caseId} reassigned (same case ID retained).`);
  };

  return (
    <PortalShell
      role="admin"
      titleBn="গভর্ন্যান্স, আবেদন বরাদ্দ ও নিরাপত্তা পর্যবেক্ষণ"
      titleEn="Governance, Case Assignment & Security"
      breadcrumbBn="অ্যাডমিন পোর্টাল / গভর্ন্যান্স"
      breadcrumbEn="Admin Portal / Governance"
    >
      <div className="space-y-6">
        {msg && <p className="rounded-xl bg-brand-soft px-4 py-2.5 text-xs font-semibold text-brand-dark">{msg}</p>}

        <div className="rounded-[var(--radius-card)] border border-line bg-paper p-5 space-y-3">
          <h2 className="text-base font-bold text-ink">
            {isBn ? "আবেদন বরাদ্দ ও মনিটরিং (খসড়া ব্যতীত)" : "Application Assignment & Monitoring (Excludes Drafts)"}
          </h2>
          {submittedCases.map((c) => (
            <div key={c.id} className="rounded-xl bg-cream p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <p className="font-bold text-ink">{c.id} · {c.status}</p>
                <p className="text-muted">{c.applicantName} · {c.targetField}</p>
              </div>
              <select
                aria-label={`Assign ${c.id}`}
                value={c.assignedOfficerId ?? ""}
                onChange={(e) => reassign(c.id, e.target.value)}
                className="rounded-lg border border-line-strong bg-paper px-3 py-1.5 text-xs"
              >
                {officers.map((o) => (
                  <option key={o.id} value={o.id}>
                    {isBn ? o.nameBn : o.nameEn}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>

        <div className="rounded-[var(--radius-card)] border border-line bg-paper p-5 text-xs space-y-2">
          <h2 className="text-sm font-bold text-ink">{isBn ? "সম্মতি ও নীতিমালা সংস্করণ" : "Consent & Policy Version"}</h2>
          <p className="text-muted">Policy v1.0 · Active Citizens with Consent: {db.citizens.filter((c) => c.consentAccepted).length}/{db.citizens.length}</p>
        </div>
      </div>
    </PortalShell>
  );
}
