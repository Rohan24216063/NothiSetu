"use client";

import { useState } from "react";

import { PortalShell } from "@/components/layout/portal-shell";
import { useLanguage } from "@/lib/i18n/language-provider";
import { usePortal } from "@/lib/portal-context";

export default function AdminSettingsPage() {
  const { locale, setLocale } = useLanguage();
  const { resetDemoData } = usePortal();
  const isBn = locale === "bn";
  const [msg, setMsg] = useState("");

  const components = [
    { name: "Next.js Frontend", status: "HEALTHY (LIVE)" },
    { name: "Spring Boot Authoritative API", status: "MOCK / PLANNED" },
    { name: "PostgreSQL Persistence", status: "LOCAL DEMO STORE" },
    { name: "FastAPI Comparison Service", status: "MOCK" },
    { name: "Neo4j / OCR / RAG / MCP", status: "PLANNED" },
  ];

  return (
    <PortalShell
      role="admin"
      titleBn="সিস্টেম সেটিংস ও হেলথ"
      titleEn="System Settings & Health"
      breadcrumbBn="অ্যাডমিন পোর্টাল / সেটিংস"
      breadcrumbEn="Admin Portal / Settings"
    >
      <div className="space-y-6">
        {msg && <p className="rounded-xl bg-brand-soft px-4 py-2.5 text-xs font-semibold text-brand-dark">{msg}</p>}

        {/* পেজ 20 — System Health */}
        <div className="rounded-[var(--radius-card)] border border-line bg-paper p-5 space-y-3">
          <h2 className="text-base font-bold text-ink">{isBn ? "সিস্টেম হেলথ" : "System Health"}</h2>
          <div className="space-y-2 text-xs">
            {components.map((c) => (
              <div key={c.name} className="rounded-xl bg-cream p-3 flex items-center justify-between">
                <span className="font-semibold text-ink">{c.name}</span>
                <span className="rounded-full bg-paper border border-line px-2.5 py-0.5 font-semibold text-muted">
                  {c.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* পেজ 21 — System Settings */}
        <div className="rounded-[var(--radius-card)] border border-line bg-paper p-5 space-y-4 text-xs">
          <h2 className="text-base font-bold text-ink">{isBn ? "সিস্টেম কনফিগারেশন" : "System Configuration"}</h2>
          <p className="text-muted">
            {isBn
              ? "ডেমো ব্যানার স্থায়ীভাবে লক করা আছে এবং বন্ধ করা যাবে না।"
              : "Demo mode banner is permanently locked and cannot be silently disabled."}
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                setLocale(isBn ? "en" : "bn");
                setMsg(isBn ? "ডিফল্ট ভাষা হালনাগাদ হয়েছে।" : "Default locale updated.");
              }}
              className="rounded-full border border-line-strong px-4 py-2 font-semibold text-ink hover:bg-brand-soft"
            >
              {isBn ? "ভাষা পরিবর্তন (EN)" : "Switch Language (বাংলা)"}
            </button>
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                setMsg(isBn ? "ডেমো ডেটা প্রাথমিক অবস্থায় রিসেট হয়েছে।" : "Demo data reset to initial state.");
              }}
              className="rounded-full border border-danger bg-danger-soft px-4 py-2 font-semibold text-danger"
            >
              {isBn ? "ডেমো ডেটা রিসেট করুন" : "Reset Demo Data"}
            </button>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
