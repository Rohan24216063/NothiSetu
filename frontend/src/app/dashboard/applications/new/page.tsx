"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { PortalShell } from "@/components/layout/portal-shell";
import { useLanguage } from "@/lib/i18n/language-provider";
import { nextDemoId } from "@/lib/mock-store";
import { usePortal } from "@/lib/portal-context";
import type { CaseApplication, DocumentType } from "@/lib/types";

export default function NewApplicationPage() {
  const router = useRouter();
  const { locale } = useLanguage();
  const { db, session, updateDb } = usePortal();
  const isBn = locale === "bn";

  const userDocs = db.documents.filter((d) => d.citizenId === session?.userId);
  const [targetDocId, setTargetDocId] = useState(userDocs[0]?.id ?? "");
  const selectedDoc = userDocs.find((d) => d.id === targetDocId);
  const fieldKeys = selectedDoc ? Object.keys(selectedDoc.fields) : [];

  const [targetField, setTargetField] = useState(fieldKeys[0] ?? "পিতার নাম");
  const [proposedValue, setProposedValue] = useState("");
  const [reason, setReason] = useState("");
  const [attachmentName, setAttachmentName] = useState("supporting-evidence-demo.pdf");
  const [previewMode, setPreviewMode] = useState(false);
  const [error, setError] = useState("");

  const currentRawValue = selectedDoc?.fields[targetField] ?? "";

  const createCase = (asSubmitted: boolean) => {
    setError("");
    if (!selectedDoc || !proposedValue.trim() || !reason.trim()) {
      setError(
        isBn
          ? "সব আবশ্যিক ঘর (প্রস্তাবিত মান ও কারণ) পূরণ করুন।"
          : "Please fill all required fields (proposed value and reason).",
      );
      return;
    }

    const citizen = db.citizens.find((c) => c.citizenId === session?.userId);
    if (!citizen) return;

    const newId = nextDemoId("CASE-2026");
    const now = new Date().toISOString().slice(0, 16).replace("T", " ");

    const newCase: CaseApplication = {
      id: newId,
      citizenId: citizen.citizenId,
      applicantName: citizen.nameBn,
      applicantMaskedId: citizen.maskedNid ?? citizen.maskedBrn,
      serviceId: selectedDoc.type as DocumentType,
      targetDocId: selectedDoc.id,
      targetDocType: selectedDoc.type,
      targetField,
      currentRawValue,
      proposedValue: proposedValue.trim(),
      reason: reason.trim(),
      status: asSubmitted ? "SUBMITTED" : "DRAFT",
      version: 1,
      createdAt: now,
      updatedAt: now,
      assignedOfficerId: asSubmitted ? "stf-off-01" : undefined,
      assignedOfficerName: asSubmitted ? "তানভীর আহমেদ" : undefined,
      evidence: attachmentName
        ? [
            {
              id: nextDemoId("EV"),
              fileName: attachmentName,
              fileType: "application/pdf",
              sizeKb: 210,
              uploadedBy: citizen.citizenId,
              uploadedAt: now,
            },
          ]
        : [],
      timeline: [
        {
          id: nextDemoId("TL"),
          timestamp: now,
          actor: citizen.nameBn,
          actorRole: "citizen",
          actionBn: asSubmitted ? "আবেদন জমা দেওয়া হয়েছে (SUBMITTED)" : "খসড়া সংরক্ষণ করা হয়েছে (DRAFT)",
          actionEn: asSubmitted ? "Application submitted (SUBMITTED)" : "Draft saved (DRAFT)",
        },
      ],
    };

    updateDb((prev) => ({
      ...prev,
      cases: [newCase, ...prev.cases],
    }));
    router.push(`/dashboard/applications/${newId}`);
  };

  const handlePreview = (e: FormEvent) => {
    e.preventDefault();
    if (!proposedValue.trim() || !reason.trim()) {
      setError(isBn ? "প্রস্তাবিত মান ও কারণ লিখুন।" : "Enter proposed value and reason.");
      return;
    }
    setError("");
    setPreviewMode(true);
  };

  return (
    <PortalShell
      role="citizen"
      titleBn="নতুন সংশোধনের আবেদন"
      titleEn="New Correction Application"
      breadcrumbBn="নাগরিক পোর্টাল / আবেদনসমূহ / নতুন"
      breadcrumbEn="Citizen Portal / Applications / New"
    >
      <div className="max-w-2xl rounded-[var(--radius-card)] border border-line bg-paper p-6 space-y-5">
        {!previewMode ? (
          <form onSubmit={handlePreview} className="space-y-4">
            <div>
              <label htmlFor="app-doc" className="block text-xs font-semibold text-ink">
                {isBn ? "লক্ষ্য নথি নির্বাচন করুন *" : "Target Document *"}
              </label>
              <select
                id="app-doc"
                value={targetDocId}
                onChange={(e) => {
                  setTargetDocId(e.target.value);
                  const nextDoc = userDocs.find((d) => d.id === e.target.value);
                  if (nextDoc) setTargetField(Object.keys(nextDoc.fields)[0] ?? "");
                }}
                className="mt-1 w-full rounded-xl border border-line-strong bg-cream px-3 py-2 text-sm"
              >
                {userDocs.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.id} — {d.type.toUpperCase()} ({d.maskedNumber})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="app-field" className="block text-xs font-semibold text-ink">
                {isBn ? "লক্ষ্য ফিল্ড *" : "Target Field *"}
              </label>
              <select
                id="app-field"
                value={targetField}
                onChange={(e) => setTargetField(e.target.value)}
                className="mt-1 w-full rounded-xl border border-line-strong bg-cream px-3 py-2 text-sm"
              >
                {fieldKeys.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-xl bg-cream p-3 text-xs">
              <p className="text-muted">{isBn ? "বর্তমান মূল মান (Read-Only):" : "Current Raw Value (Read-Only):"}</p>
              <p className="font-bold text-ink mt-0.5">{currentRawValue || "—"}</p>
            </div>

            <div>
              <label htmlFor="app-proposed" className="block text-xs font-semibold text-ink">
                {isBn ? "প্রস্তাবিত নতুন মান *" : "Proposed New Value *"}
              </label>
              <input
                id="app-proposed"
                type="text"
                required
                value={proposedValue}
                onChange={(e) => setProposedValue(e.target.value)}
                className="mt-1 w-full rounded-xl border border-line-strong bg-cream px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="app-reason" className="block text-xs font-semibold text-ink">
                {isBn ? "সংশোধনের কারণ *" : "Reason for Correction *"}
              </label>
              <textarea
                id="app-reason"
                rows={3}
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="mt-1 w-full rounded-xl border border-line-strong bg-cream px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="app-file" className="block text-xs font-semibold text-ink">
                {isBn ? "প্রমাণ সংযুক্তি (পিডিএফ/ছবি)" : "Evidence Attachment (PDF/Image)"}
              </label>
              <input
                id="app-file"
                type="text"
                value={attachmentName}
                onChange={(e) => setAttachmentName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-line-strong bg-cream px-3 py-2 text-sm"
              />
            </div>

            {error && <p role="alert" className="text-xs font-semibold text-danger">{error}</p>}

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => createCase(false)}
                className="rounded-full border border-line-strong px-5 py-2.5 text-xs font-semibold text-ink hover:bg-brand-soft"
              >
                {isBn ? "খসড়া সংরক্ষণ (DRAFT)" : "Save as Draft"}
              </button>
              <button
                type="submit"
                className="rounded-full bg-brand px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-dark"
              >
                {isBn ? "প্রিভিউ ও জমা দিন" : "Preview & Submit"}
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-ink">
              {isBn ? "জমা দেওয়ার আগে প্রিভিউ যাচাই করুন" : "Review Before Submission"}
            </h2>
            <div className="rounded-xl bg-cream p-4 text-xs space-y-2">
              <p><strong>{isBn ? "লক্ষ্য নথি:" : "Target Document:"}</strong> {selectedDoc?.id} ({selectedDoc?.type.toUpperCase()})</p>
              <p><strong>{isBn ? "ফিল্ড:" : "Field:"}</strong> {targetField}</p>
              <p><strong>{isBn ? "বর্তমান মান:" : "Current:"}</strong> {currentRawValue}</p>
              <p><strong>{isBn ? "প্রস্তাবিত মান:" : "Proposed:"}</strong> <span className="text-brand font-bold">{proposedValue}</span></p>
              <p><strong>{isBn ? "কারণ:" : "Reason:"}</strong> {reason}</p>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setPreviewMode(false)}
                className="rounded-full border border-line-strong px-5 py-2 text-xs font-semibold text-ink"
              >
                {isBn ? "সম্পাদনা করুন" : "Edit"}
              </button>
              <button
                type="button"
                onClick={() => createCase(true)}
                className="rounded-full bg-brand px-5 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
              >
                {isBn ? "নিশ্চিত করে জমা দিন" : "Confirm & Submit"}
              </button>
            </div>
          </div>
        )}
      </div>
    </PortalShell>
  );
}
