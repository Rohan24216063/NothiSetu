"use client";

import { useState, type FormEvent } from "react";

import { PortalShell } from "@/components/layout/portal-shell";
import { useLanguage } from "@/lib/i18n/language-provider";
import { usePortal } from "@/lib/portal-context";
import type { FamilyMember } from "@/lib/types";

export default function CitizenFamilyPage() {
  const { locale } = useLanguage();
  const { db, session } = usePortal();
  const isBn = locale === "bn";

  const members = db.family.filter((f) => f.citizenId === session?.userId);
  const [view, setView] = useState<"graph" | "list">("graph");
  const [selected, setSelected] = useState<FamilyMember | null>(null);
  const [reviewNote, setReviewNote] = useState("");
  const [reviewSubmitted, setReviewSubmitted] = useState("");

  const handleReviewRequest = (e: FormEvent) => {
    e.preventDefault();
    if (!reviewNote.trim()) return;
    setReviewSubmitted(
      isBn
        ? "পারিবারিক সম্পর্ক যাচাইয়ের অনুরোধ রেকর্ড করা হয়েছে। নাম দিয়ে স্বয়ংক্রিয় লিংক করা হয় না।"
        : "Family relationship review request recorded. No automatic name-based linking is performed.",
    );
    setReviewNote("");
  };

  return (
    <PortalShell
      role="citizen"
      titleBn="আমার পরিবার (Immediate Family Graph)"
      titleEn="My Family (Immediate Family Graph)"
      breadcrumbBn="নাগরিক পোর্টাল / পরিবার"
      breadcrumbEn="Citizen Portal / Family"
      primaryAction={
        <div className="flex rounded-full border border-line-strong bg-paper p-0.5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setView("graph")}
            className={`rounded-full px-3 py-1 ${view === "graph" ? "bg-brand text-white" : "text-ink"}`}
          >
            {isBn ? "গ্রাফ" : "Graph"}
          </button>
          <button
            type="button"
            onClick={() => setView("list")}
            className={`rounded-full px-3 py-1 ${view === "list" ? "bg-brand text-white" : "text-ink"}`}
          >
            {isBn ? "তালিকা" : "List"}
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="rounded-xl border border-line bg-info-soft/40 p-3.5 text-xs text-ink">
          {isBn
            ? "কেবল তাৎক্ষণিক পরিবার (নিজে, বাবা, মা, ভাই-বোন, স্বামী/স্ত্রী, সন্তান) নথির রেফারেন্স থেকে তৈরি। সম্পর্ক থাকলেই অন্যের ব্যক্তিগত নথিতে প্রবেশাধিকার পাওয়া যায় না।"
            : "Immediate family only (self, father, mother, siblings, spouse, children) derived from document references. Relationship does not grant private document access."}
        </div>

        {view === "graph" ? (
          <div className="rounded-[var(--radius-card)] border border-line bg-paper p-6 overflow-x-auto">
            <div className="min-w-[520px] flex flex-col items-center gap-6">
              {/* Parents */}
              <div className="flex gap-4">
                {members
                  .filter((m) => m.relation === "father" || m.relation === "mother")
                  .map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setSelected(m);
                        setReviewSubmitted("");
                      }}
                      className="rounded-2xl border border-line bg-cream px-4 py-3 text-left hover:border-brand"
                    >
                      <p className="text-xs font-bold text-brand">{isBn ? m.relationLabelBn : m.relationLabelEn}</p>
                      <p className="text-sm font-bold text-ink">{m.name}</p>
                      <p className="text-[11px] text-muted">{m.maskedId}</p>
                    </button>
                  ))}
              </div>

              {/* Self + Siblings + Spouse */}
              <div className="flex flex-wrap items-center justify-center gap-4">
                {members
                  .filter((m) => m.relation === "sibling")
                  .map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setSelected(m);
                        setReviewSubmitted("");
                      }}
                      className="rounded-2xl border border-line bg-cream px-4 py-3 text-left hover:border-brand"
                    >
                      <p className="text-xs font-bold text-muted">{isBn ? m.relationLabelBn : m.relationLabelEn}</p>
                      <p className="text-sm font-bold text-ink">{m.name}</p>
                    </button>
                  ))}

                <div className="rounded-2xl border-2 border-brand bg-brand-soft px-5 py-3.5 text-center">
                  <p className="text-xs font-bold text-brand-dark">{isBn ? "নিজে (Self)" : "Self"}</p>
                  <p className="text-sm font-bold text-ink">{isBn ? session?.nameBn : session?.nameEn}</p>
                </div>

                {members
                  .filter((m) => m.relation === "spouse")
                  .map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setSelected(m);
                        setReviewSubmitted("");
                      }}
                      className="rounded-2xl border border-line bg-cream px-4 py-3 text-left hover:border-brand"
                    >
                      <p className="text-xs font-bold text-violet">{isBn ? m.relationLabelBn : m.relationLabelEn}</p>
                      <p className="text-sm font-bold text-ink">{m.name}</p>
                    </button>
                  ))}
              </div>

              {/* Children */}
              <div className="flex gap-4">
                {members
                  .filter((m) => m.relation === "child")
                  .map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setSelected(m);
                        setReviewSubmitted("");
                      }}
                      className="rounded-2xl border border-warn bg-warn-soft/50 px-4 py-3 text-left hover:border-brand"
                    >
                      <p className="text-xs font-bold text-warn">
                        {isBn ? m.relationLabelBn : m.relationLabelEn} · {m.evidenceStatus}
                      </p>
                      <p className="text-sm font-bold text-ink">{m.name}</p>
                    </button>
                  ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {members.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setSelected(m);
                  setReviewSubmitted("");
                }}
                className="rounded-[var(--radius-card)] border border-line bg-paper p-4 text-left hover:border-brand flex items-center justify-between"
              >
                <div>
                  <p className="text-xs font-semibold text-brand">{isBn ? m.relationLabelBn : m.relationLabelEn}</p>
                  <p className="text-sm font-bold text-ink">{m.name}</p>
                  <p className="text-xs text-muted">{m.maskedId} · {m.sourceRef}</p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    m.evidenceStatus === "verified"
                      ? "bg-brand-soft text-brand-dark"
                      : "bg-warn-soft text-warn"
                  }`}
                >
                  {m.evidenceStatus}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* পেজ 15 — পারিবারিক সম্পর্কের বিস্তারিত Drawer/Panel */}
        {selected && (
          <div className="rounded-[var(--radius-card)] border-2 border-brand bg-paper p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-ink">
                {selected.name} ({isBn ? selected.relationLabelBn : selected.relationLabelEn})
              </h2>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="text-xs font-semibold text-muted hover:text-ink"
              >
                {isBn ? "বন্ধ করুন ✕" : "Close ✕"}
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-3 text-xs">
              <div className="rounded-xl bg-cream p-3">
                <p className="text-muted">Masked ID</p>
                <p className="font-bold text-ink">{selected.maskedId}</p>
              </div>
              <div className="rounded-xl bg-cream p-3">
                <p className="text-muted">{isBn ? "সূত্র রেফারেন্স" : "Source Reference"}</p>
                <p className="font-bold text-ink">{selected.sourceRef}</p>
              </div>
              <div className="rounded-xl bg-cream p-3">
                <p className="text-muted">{isBn ? "অবস্থা" : "Status"}</p>
                <p className="font-bold text-ink">{selected.evidenceStatus}</p>
              </div>
            </div>
            <p className="text-xs text-muted">
              {isBn
                ? "নিরাপত্তা নীতি: পরিবারের সদস্যের ব্যক্তিগত নথি ও ফিল্ড এখানে প্রদর্শিত হয় না।"
                : "Privacy policy: private documents and fields of family members are hidden."}
            </p>
            <form onSubmit={handleReviewRequest} className="space-y-2">
              <label htmlFor="fam-rev" className="block text-xs font-semibold text-ink">
                {isBn ? "সম্পর্ক যাচাইয়ের অনুরোধ (যদি অসম্পূর্ণ বা ভুল থাকে)" : "Request Relationship Review"}
              </label>
              <div className="flex gap-2">
                <input
                  id="fam-rev"
                  type="text"
                  value={reviewNote}
                  onChange={(e) => setReviewNote(e.target.value)}
                  placeholder={isBn ? "প্রমাণ ও মন্তব্য লিখুন..." : "Enter evidence note..."}
                  className="flex-1 rounded-xl border border-line-strong bg-cream px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
                >
                  {isBn ? "অনুরোধ পাঠান" : "Send Request"}
                </button>
              </div>
              {reviewSubmitted && <p className="text-xs font-semibold text-brand">{reviewSubmitted}</p>}
            </form>
          </div>
        )}
      </div>
    </PortalShell>
  );
}
