"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

import { PortalShell } from "@/components/layout/portal-shell";
import { API_MODE, ApiError, nothiSetuApi } from "@/lib/api/client";
import { useLanguage } from "@/lib/i18n/language-provider";
import { nextDemoId } from "@/lib/mock-store";
import { usePortal } from "@/lib/portal-context";
import type { CaseApplication } from "@/lib/types";

export default function SetuAssistantPage() {
  const { locale } = useLanguage();
  const { db, session, updateDb } = usePortal();
  const isBn = locale === "bn";

  const [tab, setTab] = useState<"ask" | "action">("ask");
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<
    { role: "user" | "assistant"; text: string; source?: string }[]
  >([
    {
      role: "assistant",
      text: isBn
        ? "হ্যালো! আমি সেতু AI। আমি কেবল আপনার অনুমোদিত নথি ও পর্যালোচিত নির্দেশিকা থেকে ব্যাখ্যা ও খসড়া তৈরি করি। আমি কখনো চূড়ান্ত সিদ্ধান্ত বা স্বয়ংক্রিয় জমা দিই না।"
        : "Hello! I am Setu AI. I only explain your authorized records and prepare persistent drafts. I never make final decisions or auto-submit.",
      source: "NothiSetu Official Verification Guide v1.2",
    },
  ]);

  const userMismatches = db.mismatches.filter((m) => m.citizenId === session?.userId);
  const [selectedMismatchId, setSelectedMismatchId] = useState(userMismatches[0]?.id ?? "");
  const [createdDraftId, setCreatedDraftId] = useState<string | null>(null);

  const handleAsk = async (e: FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    const q = question.trim();
    setQuestion("");

    if (API_MODE === "live" && session?.userId) {
      setMessages((prev) => [...prev, { role: "user", text: q }]);
      try {
        const res = await nothiSetuApi.setuAsk(session.userId, q, locale);
        const ans = isBn ? res.answerBn : res.answerEn;
        const src = res.sourceRefs?.map((s) => `${s.sourceId} (${s.version})`).join(", ");
        setMessages((prev) => [
          ...prev,
          { role: "assistant", text: ans || res.error || "No response", source: src || undefined },
        ]);
      } catch (err) {
        const msg =
          err instanceof ApiError && err.status === 503
            ? isBn
              ? "AI সার্ভিস বর্তমানে সংযুক্ত নয় (503)। আপনার নথি ও ম্যানুয়াল আবেদন সচল আছে।"
              : "AI service is currently unavailable (503). Your documents and manual applications remain operational."
            : isBn
              ? "সেতু AI অনুরোধ ব্যর্থ হয়েছে।"
              : "Setu AI request failed.";
        setMessages((prev) => [...prev, { role: "assistant", text: msg }]);
      }
      return;
    }

    const isCrossUser = /অন্য|other citizen|all users|সব নাগরিক/i.test(q);

    const reply = isCrossUser
      ? {
          role: "assistant" as const,
          text: isBn
            ? "নিরাপত্তা নীতি অনুযায়ী আমি অন্য কোনো নাগরিকের তথ্য দেখতে বা প্রকাশ করতে পারি না।"
            : "Per privacy policy, I cannot access or disclose any other citizen's records.",
        }
      : {
          role: "assistant" as const,
          text: isBn
            ? "আপনার নথিতে NID পিতার নামের বানানে ('Mohammad Abdul Korim' বনাম 'Md. Abdul Karim') অমিল রয়েছে। Action ট্যাব থেকে একটি স্থায়ী খসড়া তৈরি করে প্রিভিউ যাচাইয়ের পর কর্মকর্তার কাছে জমা দিতে পারেন।"
            : "Your records show a spelling mismatch in Father's Name on NID ('Mohammad Abdul Korim' vs 'Md. Abdul Karim'). Use the Action tab to create a persistent draft, then review and explicitly submit it.",
          source: "NothiSetu Official Verification Guide v1.2",
        };

    setMessages((prev) => [...prev, { role: "user", text: q }, reply]);
  };

  const handleCreateDraft = () => {
    const m = userMismatches.find((item) => item.id === selectedMismatchId);
    const citizen = db.citizens.find((c) => c.citizenId === session?.userId);
    if (!m || !citizen) return;

    const newId = nextDemoId("CASE-2026");
    const now = new Date().toISOString().slice(0, 16).replace("T", " ");
    const draft: CaseApplication = {
      id: newId,
      citizenId: citizen.citizenId,
      applicantName: citizen.nameBn,
      applicantMaskedId: citizen.maskedNid ?? citizen.maskedBrn,
      serviceId: m.targetDocType,
      targetDocId: m.targetDocId,
      targetDocType: m.targetDocType,
      targetField: m.field,
      currentRawValue: m.targetValue,
      proposedValue: m.sourceValue,
      reason: `সেতু AI খসড়া: ${m.sourceDocId}-এর সাথে সামঞ্জস্যপূর্ণ করার প্রস্তাব।`,
      mismatchId: m.id,
      status: "DRAFT",
      version: 1,
      createdAt: now,
      updatedAt: now,
      evidence: [],
      timeline: [
        {
          id: nextDemoId("TL"),
          timestamp: now,
          actor: citizen.nameBn,
          actorRole: "citizen",
          actionBn: "সেতু AI-এর মাধ্যমে স্থায়ী খসড়া (DRAFT) তৈরি হয়েছে",
          actionEn: "Persistent DRAFT created via Setu AI",
        },
      ],
    };

    updateDb((prev) => ({ ...prev, cases: [draft, ...prev.cases] }));
    setCreatedDraftId(newId);
  };

  return (
    <PortalShell
      role="citizen"
      titleBn="সেতু AI সহায়ক"
      titleEn="Setu AI Assistant"
      breadcrumbBn="নাগরিক পোর্টাল / সেতু AI"
      breadcrumbEn="Citizen Portal / Setu AI"
    >
      <div className="space-y-5">
        <div className="rounded-xl border border-warn bg-warn-soft/50 px-4 py-2.5 text-xs text-ink">
          {isBn
            ? "সীমারেখা: সেতু AI কেবল বিশ্লেষণ ও স্থায়ী খসড়া (DRAFT) তৈরি করে। আপনার প্রিভিউ ও নিশ্চিতকরণ ছাড়া কোনো আবেদন জমা হয় না।"
            : "Boundary: Setu AI only analyzes and creates persistent DRAFTs. Nothing is submitted without your preview and explicit confirmation."}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("ask")}
            className={`rounded-full px-4 py-2 text-xs font-semibold ${
              tab === "ask" ? "bg-brand text-white" : "border border-line-strong bg-paper text-ink"
            }`}
          >
            {isBn ? "জিজ্ঞাসা (Ask)" : "Ask"}
          </button>
          <button
            type="button"
            onClick={() => setTab("action")}
            className={`rounded-full px-4 py-2 text-xs font-semibold ${
              tab === "action" ? "bg-brand text-white" : "border border-line-strong bg-paper text-ink"
            }`}
          >
            {isBn ? "খসড়া তৈরি (Action Draft)" : "Action (Create Draft)"}
          </button>
        </div>

        {tab === "ask" ? (
          <div className="rounded-[var(--radius-card)] border border-line bg-paper p-5 space-y-4">
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`rounded-2xl p-3.5 text-sm ${
                    msg.role === "user"
                      ? "bg-brand text-white ml-8"
                      : "bg-cream border border-line text-ink mr-8"
                  }`}
                >
                  <p>{msg.text}</p>
                  {msg.source && (
                    <p className="mt-1.5 text-[11px] opacity-75">
                      {isBn ? "সূত্র:" : "Source:"} {msg.source}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <form onSubmit={handleAsk} className="flex gap-2">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder={
                  isBn ? "আপনার নথি বা অসংগতি নিয়ে প্রশ্ন লিখুন..." : "Ask about your records or mismatches..."
                }
                className="flex-1 rounded-xl border border-line-strong bg-cream px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                className="rounded-full bg-brand px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-dark"
              >
                {isBn ? "পাঠান" : "Send"}
              </button>
            </form>
          </div>
        ) : (
          <div className="rounded-[var(--radius-card)] border border-line bg-paper p-6 space-y-4">
            <h2 className="text-base font-bold text-ink">
              {isBn ? "অসংগতি থেকে স্থায়ী খসড়া (DRAFT) তৈরি করুন" : "Create Persistent Draft from Mismatch"}
            </h2>
            <div>
              <label htmlFor="ai-mis" className="block text-xs font-semibold text-ink">
                {isBn ? "অসংগতি নির্বাচন করুন" : "Select Mismatch"}
              </label>
              <select
                id="ai-mis"
                value={selectedMismatchId}
                onChange={(e) => setSelectedMismatchId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-line-strong bg-cream px-3 py-2 text-sm"
              >
                {userMismatches.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.id}: {isBn ? m.fieldLabelBn : m.fieldLabelEn} ({m.targetValue} → {m.sourceValue})
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={handleCreateDraft}
              className="rounded-full bg-brand px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-dark"
            >
              {isBn ? "স্থায়ী খসড়া তৈরি করুন (জমা হবে না)" : "Create Persistent Draft (Not Submitted)"}
            </button>
            {createdDraftId && (
              <div className="rounded-xl bg-brand-soft p-4 text-xs text-ink space-y-2">
                <p className="font-bold">
                  {isBn
                    ? `খসড়া ${createdDraftId} তৈরি হয়েছে! প্রিভিউ দেখে নিশ্চিত করলে তবেই জমা হবে।`
                    : `Draft ${createdDraftId} created! Review and explicitly confirm to submit.`}
                </p>
                <Link
                  href={`/dashboard/applications/${createdDraftId}`}
                  className="inline-flex font-bold text-brand underline"
                >
                  {isBn ? "খসড়া খুলুন ও প্রিভিউ দেখুন →" : "Open Draft & Preview →"}
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </PortalShell>
  );
}
