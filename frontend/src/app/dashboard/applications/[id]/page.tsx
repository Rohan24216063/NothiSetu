"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState, type FormEvent } from "react";

import { PortalShell } from "@/components/layout/portal-shell";
import { useLanguage } from "@/lib/i18n/language-provider";
import { usePortal } from "@/lib/portal-context";

export default function CitizenApplicationDetailPage() {
  const params = useParams<{ id: string }>();
  const { locale } = useLanguage();
  const { db, session, updateDb } = usePortal();
  const isBn = locale === "bn";

  const app = db.cases.find(
    (c) => c.id === params.id && c.citizenId === session?.userId,
  );

  const [replyText, setReplyText] = useState("");
  const [replyFile, setReplyFile] = useState("additional-evidence-demo.pdf");
  const [feedback, setFeedback] = useState("");

  if (!app) {
    return (
      <PortalShell role="citizen" titleBn="আবেদন পাওয়া যায়নি" titleEn="Application Not Found">
        <Link href="/dashboard/applications" className="text-sm font-semibold text-brand hover:underline">
          ← {isBn ? "আবেদনের তালিকায় ফিরুন" : "Back to Applications"}
        </Link>
      </PortalShell>
    );
  }

  const handleSubmitDraft = () => {
    const now = new Date().toISOString().slice(0, 16).replace("T", " ");
    updateDb((prev) => ({
      ...prev,
      cases: prev.cases.map((c) =>
        c.id === app.id
          ? {
              ...c,
              status: "SUBMITTED",
              version: c.version + 1,
              updatedAt: now,
              assignedOfficerId: "stf-off-01",
              assignedOfficerName: "তানভীর আহমেদ",
              timeline: [
                ...c.timeline,
                {
                  id: `TL-${Date.now()}`,
                  timestamp: now,
                  actor: c.applicantName,
                  actorRole: "citizen",
                  actionBn: "খসড়া থেকে চূড়ান্ত আবেদন জমা দেওয়া হয়েছে (SUBMITTED)",
                  actionEn: "Draft explicitly submitted (SUBMITTED)",
                },
              ],
            }
          : c,
      ),
    }));
    setFeedback(isBn ? "আবেদন সফলভাবে জমা হয়েছে (একই কেস আইডি অক্ষুণ্ণ)।" : "Application submitted (same case ID retained).");
  };

  const handleEvidenceReply = (e: FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    const now = new Date().toISOString().slice(0, 16).replace("T", " ");
    updateDb((prev) => ({
      ...prev,
      cases: prev.cases.map((c) =>
        c.id === app.id
          ? {
              ...c,
              status: "UNDER_REVIEW",
              version: c.version + 1,
              updatedAt: now,
              evidence: [
                ...c.evidence,
                {
                  id: `EV-${Date.now()}`,
                  fileName: replyFile || "reply-evidence.pdf",
                  fileType: "application/pdf",
                  sizeKb: 195,
                  uploadedBy: c.citizenId,
                  uploadedAt: now,
                  note: replyText.trim(),
                },
              ],
              timeline: [
                ...c.timeline,
                {
                  id: `TL-${Date.now()}`,
                  timestamp: now,
                  actor: c.applicantName,
                  actorRole: "citizen",
                  actionBn: "অতিরিক্ত প্রমাণ জমা দেওয়া হয়েছে → UNDER_REVIEW",
                  actionEn: "Additional evidence submitted → UNDER_REVIEW",
                  note: replyText.trim(),
                },
              ],
            }
          : c,
      ),
    }));
    setReplyText("");
    setFeedback(isBn ? "অতিরিক্ত প্রমাণ জমা হয়েছে এবং আবেদন পুনরায় পর্যালোচনায় গেছে।" : "Evidence submitted and case returned to UNDER_REVIEW.");
  };

  return (
    <PortalShell
      role="citizen"
      titleBn={`আবেদন ${app.id}`}
      titleEn={`Application ${app.id}`}
      breadcrumbBn="নাগরিক পোর্টাল / আবেদনসমূহ / বিস্তারিত"
      breadcrumbEn="Citizen Portal / Applications / Detail"
    >
      <div className="space-y-6">
        {feedback && (
          <div className="rounded-xl bg-brand-soft px-4 py-3 text-xs font-semibold text-brand-dark">
            {feedback}
          </div>
        )}

        <div className="rounded-[var(--radius-card)] border border-line bg-paper p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs text-muted">
                {app.targetDocId} ({app.targetDocType.toUpperCase()}) · v{app.version}
              </p>
              <h2 className="text-lg font-bold text-ink">{app.targetField}</h2>
            </div>
            <span className="rounded-full bg-info-soft px-3 py-1 text-xs font-bold text-info">
              {app.status}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 text-xs">
            <div className="rounded-xl bg-cream p-3.5">
              <p className="text-muted">{isBn ? "বর্তমান মান" : "Current Raw Value"}</p>
              <p className="font-bold text-ink mt-0.5">{app.currentRawValue}</p>
            </div>
            <div className="rounded-xl bg-cream p-3.5">
              <p className="text-muted">{isBn ? "প্রস্তাবিত মান" : "Proposed Value"}</p>
              <p className="font-bold text-brand mt-0.5">{app.proposedValue}</p>
            </div>
          </div>

          <p className="text-xs text-muted">
            <strong>{isBn ? "কারণ:" : "Reason:"}</strong> {app.reason}
          </p>

          {app.decisionReason && (
            <div className="rounded-xl border border-brand bg-brand-soft/40 p-3.5 text-xs text-ink">
              <strong>{isBn ? "কর্মকর্তার সিদ্ধান্তের কারণ:" : "Officer Decision Reason:"}</strong>{" "}
              {app.decisionReason}
            </div>
          )}

          {app.status === "DRAFT" && (
            <button
              type="button"
              onClick={handleSubmitDraft}
              className="rounded-full bg-brand px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-dark"
            >
              {isBn ? "খসড়া নিশ্চিত করে জমা দিন" : "Confirm & Submit Draft"}
            </button>
          )}
        </div>

        {/* পেজ 25 — অতিরিক্ত প্রমাণ প্রদান */}
        {app.status === "EVIDENCE_REQUESTED" && (
          <div className="rounded-[var(--radius-card)] border-2 border-warn bg-paper p-6 space-y-4">
            <h2 className="text-base font-bold text-ink">
              {isBn ? "অতিরিক্ত প্রমাণ প্রদান করুন" : "Submit Additional Evidence"}
            </h2>
            <p className="rounded-xl bg-warn-soft p-3 text-xs text-ink">
              <strong>{isBn ? "কর্মকর্তার অনুরোধ:" : "Officer Request:"}</strong> {app.evidenceRequestText}
            </p>
            <form onSubmit={handleEvidenceReply} className="space-y-3">
              <div>
                <label htmlFor="ev-file" className="block text-xs font-semibold text-ink">
                  {isBn ? "সংযুক্ত ফাইল (PDF/JPG)" : "Attachment File (PDF/JPG)"}
                </label>
                <input
                  id="ev-file"
                  type="text"
                  value={replyFile}
                  onChange={(e) => setReplyFile(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-line-strong bg-cream px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label htmlFor="ev-reply" className="block text-xs font-semibold text-ink">
                  {isBn ? "উত্তর ও ব্যাখ্যা *" : "Reply Note *"}
                </label>
                <textarea
                  id="ev-reply"
                  rows={2}
                  required
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-line-strong bg-cream px-3 py-2 text-xs"
                />
              </div>
              <button
                type="submit"
                className="rounded-full bg-brand px-5 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
              >
                {isBn ? "প্রমাণ জমা দিন" : "Submit Evidence Reply"}
              </button>
            </form>
          </div>
        )}

        {/* Timeline */}
        <div className="rounded-[var(--radius-card)] border border-line bg-paper p-6">
          <h2 className="text-base font-bold text-ink mb-4">
            {isBn ? "আবেদনের টাইমলাইন" : "Application Timeline"}
          </h2>
          <ol className="space-y-3 border-l-2 border-line pl-4">
            {app.timeline.map((ev) => (
              <li key={ev.id} className="text-xs">
                <p className="font-bold text-ink">{isBn ? ev.actionBn : ev.actionEn}</p>
                <p className="text-muted">
                  {ev.actor} ({ev.actorRole}) · {ev.timestamp}
                </p>
                {ev.note && <p className="mt-0.5 text-ink">{ev.note}</p>}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </PortalShell>
  );
}
