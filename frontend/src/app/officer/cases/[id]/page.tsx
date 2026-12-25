"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";

import { PortalShell } from "@/components/layout/portal-shell";
import { useLanguage } from "@/lib/i18n/language-provider";
import { nextDemoId } from "@/lib/mock-store";
import { usePortal } from "@/lib/portal-context";

export default function OfficerCaseDetailPage() {
  const params = useParams<{ id: string }>();
  const { locale } = useLanguage();
  const { db, session, updateDb } = usePortal();
  const isBn = locale === "bn";

  const app = db.cases.find(
    (c) => c.id === params.id && c.status !== "DRAFT" && c.assignedOfficerId === session?.userId,
  );

  const [decisionNote, setDecisionNote] = useState("");
  const [referOfficerId, setReferOfficerId] = useState("stf-off-02");
  const [showRevisionPreview, setShowRevisionPreview] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  if (!app) {
    return (
      <PortalShell role="officer" titleBn="আবেদন পাওয়া যায়নি (403/404)" titleEn="Case Not Found (403/404)">
        <Link href="/officer/cases" className="text-sm font-semibold text-brand hover:underline">
          ← {isBn ? "নির্ধারিত তালিকায় ফিরুন" : "Back to Assigned Cases"}
        </Link>
      </PortalShell>
    );
  }

  const targetDoc = db.documents.find((d) => d.id === app.targetDocId);
  const isClosed = app.status === "APPROVED" || app.status === "REJECTED";
  const now = () => new Date().toISOString().slice(0, 16).replace("T", " ");

  const handleRequestEvidence = () => {
    setError("");
    if (!decisionNote.trim()) {
      setError(isBn ? "অতিরিক্ত প্রমাণের কারণ লিখুন।" : "Please specify the reason for requesting evidence.");
      return;
    }
    const ts = now();
    updateDb((prev) => ({
      ...prev,
      cases: prev.cases.map((c) =>
        c.id === app.id
          ? {
              ...c,
              status: "EVIDENCE_REQUESTED",
              version: c.version + 1,
              updatedAt: ts,
              evidenceRequestText: decisionNote.trim(),
              evidenceRequestDate: ts,
              timeline: [
                ...c.timeline,
                {
                  id: `TL-${Date.now()}`,
                  timestamp: ts,
                  actor: session?.nameBn ?? "Officer",
                  actorRole: "officer",
                  actionBn: "অতিরিক্ত প্রমাণ চাওয়া হয়েছে (EVIDENCE_REQUESTED)",
                  actionEn: "Additional evidence requested",
                  note: decisionNote.trim(),
                },
              ],
            }
          : c,
      ),
      notifications: [
        {
          id: `NOTIF-${Date.now()}`,
          recipientRole: "citizen",
          recipientId: app.citizenId,
          titleBn: "অতিরিক্ত প্রমাণ চাওয়া হয়েছে",
          titleEn: "Additional evidence requested",
          bodyBn: `${app.id}: ${decisionNote.trim()}`,
          bodyEn: `${app.id}: ${decisionNote.trim()}`,
          caseId: app.id,
          createdAt: ts,
          read: false,
        },
        ...prev.notifications,
      ],
    }));
    setDecisionNote("");
    setFeedback(isBn ? "অতিরিক্ত প্রমাণের অনুরোধ পাঠানো হয়েছে।" : "Evidence request sent.");
  };

  const handleApprove = () => {
    setError("");
    if (!decisionNote.trim()) {
      setError(isBn ? "অনুমোদনের কারণ লিখুন।" : "Approval reason is required.");
      return;
    }
    const ts = now();
    const revRef = nextDemoId("REV");
    updateDb((prev) => ({
      ...prev,
      cases: prev.cases.map((c) =>
        c.id === app.id
          ? {
              ...c,
              status: "APPROVED",
              version: c.version + 1,
              updatedAt: ts,
              decisionReason: decisionNote.trim(),
              revisionId: revRef,
              timeline: [
                ...c.timeline,
                {
                  id: `TL-${Date.now()}`,
                  timestamp: ts,
                  actor: session?.nameBn ?? "Officer",
                  actorRole: "officer",
                  actionBn: `অনুমোদিত (APPROVED) · নথি সংস্করণ হালনাগাদ (${revRef})`,
                  actionEn: `Approved · Document revision created (${revRef})`,
                  note: decisionNote.trim(),
                },
              ],
            }
          : c,
      ),
      documents: prev.documents.map((d) =>
        d.id === app.targetDocId
          ? {
              ...d,
              version: d.version + 1,
              status: "consistent",
              fields: { ...d.fields, [app.targetField]: app.proposedValue },
              versions: [
                ...d.versions,
                {
                  version: d.version + 1,
                  updatedAt: ts,
                  updatedBy: session?.nameBn ?? "Officer",
                  decisionRef: revRef,
                  changes: [
                    {
                      field: app.targetField,
                      oldValue: app.currentRawValue,
                      newValue: app.proposedValue,
                    },
                  ],
                },
              ],
            }
          : d,
      ),
      auditLogs: [
        {
          id: `AUD-${Date.now()}`,
          actorRole: "officer",
          actorId: session?.userId ?? "OFF",
          action: "CASE_APPROVED_AND_REVISED",
          resourceRef: `${app.id} / ${app.targetDocId}`,
          timestamp: ts,
          outcome: "success",
          summaryBn: `${app.id} অনুমোদিত এবং ${app.targetDocId} নতুন সংস্করণে হালনাগাদ হয়েছে।`,
          summaryEn: `${app.id} approved and ${app.targetDocId} revised.`,
        },
        ...prev.auditLogs,
      ],
      notifications: [
        {
          id: `NOTIF-${Date.now()}`,
          recipientRole: "citizen",
          recipientId: app.citizenId,
          titleBn: "আবেদন অনুমোদিত হয়েছে",
          titleEn: "Application Approved",
          bodyBn: `${app.id} অনুমোদিত হয়েছে এবং নথির নতুন সংস্করণ তৈরি হয়েছে।`,
          bodyEn: `${app.id} has been approved and a new document version was created.`,
          caseId: app.id,
          createdAt: ts,
          read: false,
        },
        ...prev.notifications,
      ],
    }));
    setShowRevisionPreview(false);
    setDecisionNote("");
    setFeedback(isBn ? "আবেদন অনুমোদিত হয়েছে ও নথির নতুন সংস্করণ তৈরি হয়েছে।" : "Application approved and document revised.");
  };

  const handleReject = () => {
    setError("");
    if (!decisionNote.trim()) {
      setError(isBn ? "প্রত্যাখ্যানের কারণ লিখুন।" : "Rejection reason is required.");
      return;
    }
    const ts = now();
    updateDb((prev) => ({
      ...prev,
      cases: prev.cases.map((c) =>
        c.id === app.id
          ? {
              ...c,
              status: "REJECTED",
              version: c.version + 1,
              updatedAt: ts,
              decisionReason: decisionNote.trim(),
              timeline: [
                ...c.timeline,
                {
                  id: `TL-${Date.now()}`,
                  timestamp: ts,
                  actor: session?.nameBn ?? "Officer",
                  actorRole: "officer",
                  actionBn: "প্রত্যাখ্যাত (REJECTED) — নথি অপরিবর্তিত",
                  actionEn: "Rejected — document unchanged",
                  note: decisionNote.trim(),
                },
              ],
            }
          : c,
      ),
      auditLogs: [
        {
          id: `AUD-${Date.now()}`,
          actorRole: "officer",
          actorId: session?.userId ?? "OFF",
          action: "CASE_REJECTED",
          resourceRef: app.id,
          timestamp: ts,
          outcome: "success",
          summaryBn: `${app.id} প্রত্যাখ্যাত হয়েছে।`,
          summaryEn: `${app.id} rejected.`,
        },
        ...prev.auditLogs,
      ],
    }));
    setDecisionNote("");
    setFeedback(isBn ? "আবেদন প্রত্যাখ্যান করা হয়েছে (নথি অপরিবর্তিত)।" : "Application rejected (document unchanged).");
  };

  const handleRefer = () => {
    setError("");
    if (!decisionNote.trim()) {
      setError(isBn ? "রেফারের কারণ লিখুন।" : "Referral reason is required.");
      return;
    }
    const targetOfficer = db.staff.find((s) => s.id === referOfficerId);
    const ts = now();
    updateDb((prev) => ({
      ...prev,
      cases: prev.cases.map((c) =>
        c.id === app.id
          ? {
              ...c,
              assignedOfficerId: referOfficerId,
              assignedOfficerName: targetOfficer?.nameBn ?? "Officer",
              version: c.version + 1,
              updatedAt: ts,
              timeline: [
                ...c.timeline,
                {
                  id: `TL-${Date.now()}`,
                  timestamp: ts,
                  actor: session?.nameBn ?? "Officer",
                  actorRole: "officer",
                  actionBn: `${targetOfficer?.nameBn}-এর কাছে রেফার করা হয়েছে (একই কেস আইডি)`,
                  actionEn: `Referred to ${targetOfficer?.nameEn} (same case ID)`,
                  note: decisionNote.trim(),
                },
              ],
            }
          : c,
      ),
    }));
    setFeedback(isBn ? "আবেদনটি অন্য কর্মকর্তার কাছে রেফার করা হয়েছে।" : "Case referred to another officer.");
  };

  return (
    <PortalShell
      role="officer"
      titleBn={`কেস পর্যালোচনা — ${app.id}`}
      titleEn={`Case Review — ${app.id}`}
      breadcrumbBn="কর্মকর্তা পোর্টাল / নির্ধারিত আবেদন / বিস্তারিত"
      breadcrumbEn="Officer Portal / Assigned Cases / Detail"
    >
      <div className="space-y-6">
        {feedback && <p className="rounded-xl bg-brand-soft px-4 py-3 text-xs font-semibold text-brand-dark">{feedback}</p>}
        {error && <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-xs font-semibold text-danger">{error}</p>}

        {/* Identity & Comparison */}
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-[var(--radius-card)] border border-line bg-paper p-5 space-y-2 text-xs">
            <h2 className="text-sm font-bold text-ink">{isBn ? "আবেদনকারী পরিচয় (Scoped)" : "Applicant Identity (Scoped)"}</h2>
            <p><strong>{isBn ? "নাম:" : "Name:"}</strong> {app.applicantName}</p>
            <p><strong>Masked ID:</strong> {app.applicantMaskedId}</p>
            <p><strong>{isBn ? "লক্ষ্য নথি:" : "Target Document:"}</strong> {app.targetDocId} (v{targetDoc?.version ?? 1})</p>
            <p><strong>{isBn ? "স্ট্যাটাস:" : "Status:"}</strong> {app.status}</p>
          </div>

          <div className="rounded-[var(--radius-card)] border border-line bg-paper p-5 space-y-2 text-xs">
            <h2 className="text-sm font-bold text-ink">{isBn ? "নথি তুলনা ও AI বিশ্লেষণ" : "Comparison & AI Analysis"}</h2>
            <p><strong>{isBn ? "ফিল্ড:" : "Field:"}</strong> {app.targetField}</p>
            <p><strong>{isBn ? "বর্তমান মূল মান:" : "Current Raw:"}</strong> {app.currentRawValue}</p>
            <p><strong>{isBn ? "প্রস্তাবিত মান:" : "Proposed:"}</strong> <span className="font-bold text-brand">{app.proposedValue}</span></p>
            <p className="text-muted">
              {isBn ? "AI নোট: চূড়ান্ত সিদ্ধান্ত সম্পূর্ণভাবে কর্মকর্তার।" : "AI Note: Final decision rests solely with the officer."}
            </p>
          </div>
        </div>

        {/* Evidence Review */}
        <div className="rounded-[var(--radius-card)] border border-line bg-paper p-5">
          <h2 className="text-sm font-bold text-ink mb-3">{isBn ? "সংযুক্ত প্রমাণসমূহ" : "Submitted Evidence"}</h2>
          <div className="space-y-2 text-xs">
            {app.evidence.map((ev) => (
              <div key={ev.id} className="rounded-xl bg-cream p-3 flex items-center justify-between">
                <span>{ev.fileName} ({ev.sizeKb} KB)</span>
                <span className="text-muted">{ev.uploadedAt}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Decision Controls (পেজ 09–14) */}
        {!isClosed && (
          <div className="rounded-[var(--radius-card)] border border-line bg-paper p-6 space-y-4">
            <h2 className="text-base font-bold text-ink">{isBn ? "কর্মকর্তার সিদ্ধান্ত ও কার্যক্রম" : "Officer Decision & Actions"}</h2>
            <textarea
              rows={3}
              value={decisionNote}
              onChange={(e) => setDecisionNote(e.target.value)}
              placeholder={isBn ? "সিদ্ধান্ত, প্রমাণ অনুরোধ বা রেফারের কারণ লিখুন *" : "Enter decision, evidence request, or referral reason *"}
              className="w-full rounded-xl border border-line-strong bg-cream px-3.5 py-2.5 text-xs"
            />

            {showRevisionPreview && (
              <div className="rounded-xl border-2 border-brand bg-brand-soft/40 p-4 text-xs space-y-2">
                <p className="font-bold text-ink">{isBn ? "নথি সংস্করণ প্রিভিউ (Revision Preview)" : "Document Revision Preview"}</p>
                <p>
                  {app.targetDocId}: v{targetDoc?.version ?? 1} → v{(targetDoc?.version ?? 1) + 1}
                </p>
                <p>
                  <strong>{app.targetField}:</strong>{" "}
                  <span className="line-through text-danger">{app.currentRawValue}</span> →{" "}
                  <span className="font-bold text-brand">{app.proposedValue}</span>
                </p>
                <button
                  type="button"
                  onClick={handleApprove}
                  className="rounded-full bg-brand px-4 py-1.5 text-xs font-semibold text-white"
                >
                  {isBn ? "চূড়ান্ত অনুমোদন নিশ্চিত করুন" : "Confirm Final Approval"}
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setShowRevisionPreview((v) => !v)}
                className="rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
              >
                {isBn ? "অনুমোদন প্রিভিউ" : "Preview Approval"}
              </button>
              <button
                type="button"
                onClick={handleRequestEvidence}
                className="rounded-full border border-warn bg-warn-soft px-4 py-2 text-xs font-semibold text-warn"
              >
                {isBn ? "অতিরিক্ত প্রমাণ চান" : "Request Evidence"}
              </button>
              <button
                type="button"
                onClick={handleReject}
                className="rounded-full border border-danger bg-danger-soft px-4 py-2 text-xs font-semibold text-danger"
              >
                {isBn ? "প্রত্যাখ্যান করুন" : "Reject"}
              </button>
              <div className="flex items-center gap-2">
                <select
                  aria-label="Refer to officer"
                  value={referOfficerId}
                  onChange={(e) => setReferOfficerId(e.target.value)}
                  className="rounded-lg border border-line-strong bg-cream px-2.5 py-1.5 text-xs"
                >
                  {db.staff
                    .filter((s) => s.role === "officer" && s.id !== session?.userId)
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {isBn ? s.nameBn : s.nameEn}
                      </option>
                    ))}
                </select>
                <button
                  type="button"
                  onClick={handleRefer}
                  className="rounded-full border border-line-strong px-3.5 py-1.5 text-xs font-semibold text-ink hover:bg-brand-soft"
                >
                  {isBn ? "রেফার করুন" : "Refer"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </PortalShell>
  );
}
