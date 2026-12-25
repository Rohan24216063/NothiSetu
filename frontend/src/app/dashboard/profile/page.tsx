"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

import { PortalShell } from "@/components/layout/portal-shell";
import { useLanguage } from "@/lib/i18n/language-provider";
import { maskId, normalizeDigits } from "@/lib/mock-store";
import { usePortal } from "@/lib/portal-context";

export default function CitizenProfilePage() {
  const { locale } = useLanguage();
  const { db, session, updateDb } = usePortal();
  const isBn = locale === "bn";

  const citizen = db.citizens.find((c) => c.citizenId === session?.userId);
  const [newNid, setNewNid] = useState("");
  const [otp, setOtp] = useState("");
  const [upgradeMsg, setUpgradeMsg] = useState("");
  const [upgradeErr, setUpgradeErr] = useState("");

  const handleUpgrade = (e: FormEvent) => {
    e.preventDefault();
    setUpgradeErr("");
    setUpgradeMsg("");
    const normNid = normalizeDigits(newNid);
    if (normNid.length < 10) {
      setUpgradeErr(isBn ? "সঠিক NID নম্বর দিন (কমপক্ষে ১০ অঙ্ক)।" : "Enter a valid NID (at least 10 digits).");
      return;
    }
    if (normalizeDigits(otp) !== "123456") {
      setUpgradeErr(isBn ? "ভুল OTP (ডেমো কোড: 123456)।" : "Invalid OTP (Demo code: 123456).");
      return;
    }
    if (db.citizens.some((c) => c.nid === normNid)) {
      setUpgradeErr(isBn ? "এই NID ইতোমধ্যে অন্য অ্যাকাউন্টে যুক্ত আছে।" : "This NID is already linked to another account.");
      return;
    }
    updateDb((prev) => ({
      ...prev,
      citizens: prev.citizens.map((c) =>
        c.citizenId === citizen?.citizenId
          ? { ...c, nid: normNid, maskedNid: maskId(normNid) }
          : c,
      ),
    }));
    setUpgradeMsg(
      isBn
        ? "NID সফলভাবে একই অ্যাকাউন্টে যুক্ত হয়েছে; পূর্বের সব কেস ইতিহাস অক্ষুণ্ণ আছে।"
        : "NID attached to the same account; all previous case history is preserved.",
    );
    setNewNid("");
    setOtp("");
  };

  return (
    <PortalShell
      role="citizen"
      titleBn="আমার প্রোফাইল"
      titleEn="My Profile"
      breadcrumbBn="নাগরিক পোর্টাল / প্রোফাইল"
      breadcrumbEn="Citizen Portal / Profile"
    >
      <div className="space-y-6">
        <div className="rounded-[var(--radius-card)] border border-line bg-paper p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-ink">
              {isBn ? "নাগরিক পরিচয় (Read-Only)" : "Citizen Identity (Read-Only)"}
            </h2>
            <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-dark">
              {citizen?.status?.toUpperCase()}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 text-sm">
            <div className="rounded-xl bg-cream p-3.5">
              <p className="text-xs text-muted">{isBn ? "নাম (বাংলা)" : "Name (Bangla)"}</p>
              <p className="font-semibold text-ink">{citizen?.nameBn}</p>
            </div>
            <div className="rounded-xl bg-cream p-3.5">
              <p className="text-xs text-muted">{isBn ? "নাম (ইংরেজি)" : "Name (English)"}</p>
              <p className="font-semibold text-ink">{citizen?.nameEn}</p>
            </div>
            <div className="rounded-xl bg-cream p-3.5">
              <p className="text-xs text-muted">{isBn ? "জন্মতারিখ" : "Date of Birth"}</p>
              <p className="font-semibold text-ink">{citizen?.dob}</p>
            </div>
            <div className="rounded-xl bg-cream p-3.5">
              <p className="text-xs text-muted">BRN (Masked)</p>
              <p className="font-semibold text-ink">{citizen?.maskedBrn}</p>
            </div>
            <div className="rounded-xl bg-cream p-3.5">
              <p className="text-xs text-muted">NID (Masked)</p>
              <p className="font-semibold text-ink">
                {citizen?.maskedNid ?? (isBn ? "অনুপস্থিত (BRN-only)" : "Absent (BRN-only)")}
              </p>
            </div>
            <div className="rounded-xl bg-cream p-3.5">
              <p className="text-xs text-muted">{isBn ? "যাচাইকৃত মোবাইল" : "Verified Mobile"}</p>
              <p className="font-semibold text-ink">{citizen?.maskedMobile}</p>
            </div>
          </div>

          <p className="text-xs text-muted">
            {isBn
              ? "নিরাপত্তার জন্য প্রোফাইল থেকে সরাসরি পরিচয় তথ্য সম্পাদনা বন্ধ। সংশোধনের জন্য আবেদন করুন।"
              : "Direct profile identity editing is disabled. Submit a correction application instead."}
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/dashboard/documents"
              className="rounded-full border border-line-strong px-4 py-2 text-xs font-semibold text-ink hover:bg-brand-soft"
            >
              {isBn ? "নথিসমূহ দেখুন" : "View Documents"}
            </Link>
            <Link
              href="/dashboard/applications/new"
              className="rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
            >
              {isBn ? "সংশোধনের খসড়া তৈরি করুন" : "Create Correction Draft"}
            </Link>
          </div>
        </div>

        {/* পেজ 27 — BRN থেকে NID Upgrade */}
        <div className="rounded-[var(--radius-card)] border border-line bg-paper p-6">
          <h2 className="text-base font-bold text-ink">
            {isBn ? "BRN থেকে NID আপগ্রেড" : "BRN to NID Upgrade"}
          </h2>
          {citizen?.nid ? (
            <p className="mt-2 text-sm text-muted">
              {isBn
                ? `আপনার অ্যাকাউন্টে ইতোমধ্যে NID (${citizen.maskedNid}) যুক্ত আছে।`
                : `Your account already has NID (${citizen.maskedNid}) linked.`}
            </p>
          ) : (
            <form onSubmit={handleUpgrade} className="mt-4 space-y-4 max-w-md">
              <p className="text-xs text-muted">
                {isBn
                  ? "নতুন NID যুক্ত হলে কোনো নতুন অ্যাকাউন্ট তৈরি হবে না; আপনার বর্তমান citizen_id ও সব আবেদন ইতিহাস অক্ষুণ্ণ থাকবে।"
                  : "Attaching a new NID keeps your same citizen_id and case history without creating a new account."}
              </p>
              <div>
                <label htmlFor="up-nid" className="block text-xs font-semibold text-ink">
                  {isBn ? "নতুন NID নম্বর *" : "New NID Number *"}
                </label>
                <input
                  id="up-nid"
                  type="text"
                  required
                  value={newNid}
                  onChange={(e) => setNewNid(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-line-strong bg-cream px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="up-otp" className="block text-xs font-semibold text-ink">
                  {isBn ? "যাচাই OTP (ডেমো: 123456) *" : "Verification OTP (Demo: 123456) *"}
                </label>
                <input
                  id="up-otp"
                  type="text"
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-line-strong bg-cream px-3 py-2 text-sm"
                />
              </div>
              {upgradeErr && <p className="text-xs font-semibold text-danger">{upgradeErr}</p>}
              {upgradeMsg && <p className="text-xs font-semibold text-brand">{upgradeMsg}</p>}
              <button
                type="submit"
                className="rounded-full bg-brand px-5 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
              >
                {isBn ? "NID যুক্ত করুন" : "Attach NID"}
              </button>
            </form>
          )}
        </div>
      </div>
    </PortalShell>
  );
}
