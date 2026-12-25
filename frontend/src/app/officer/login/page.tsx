"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { API_MODE, nothiSetuApi } from "@/lib/api/client";
import { useLanguage } from "@/lib/i18n/language-provider";
import { usePortal } from "@/lib/portal-context";

export default function OfficerLoginPage() {
  const router = useRouter();
  const { locale } = useLanguage();
  const { db, setSession } = usePortal();
  const isBn = locale === "bn";

  const [staffId, setStaffId] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (API_MODE === "live") {
      try {
        const res = await nothiSetuApi.staffLogin({
          staffId: staffId.trim(),
          password,
          role: "officer",
        });
        setSession({
          role: "officer",
          userId: res.userId,
          nameBn: res.nameBn,
          nameEn: res.nameEn,
        });
        router.push("/officer");
      } catch {
        setError(isBn ? "কর্মকর্তা আইডি বা পাসওয়ার্ড সঠিক নয়।" : "Invalid officer credentials.");
      }
      return;
    }
    const officer = db.staff.find(
      (s) => s.role === "officer" && s.staffId === staffId.trim() && s.password === password,
    );
    if (!officer) {
      setError(isBn ? "কর্মকর্তা আইডি বা পাসওয়ার্ড সঠিক নয়।" : "Invalid officer credentials.");
      return;
    }
    setSession({
      role: "officer",
      userId: officer.id,
      nameBn: officer.nameBn,
      nameEn: officer.nameEn,
    });
    router.push("/officer");
  };

  return (
    <section className="py-12 sm:py-16">
      <div className="nx-container max-w-lg">
        <div className="rounded-[var(--radius-panel)] border border-line bg-paper p-6 sm:p-8 shadow-sm">
          <p className="inline-flex rounded-full bg-warn-soft px-3 py-1 text-xs font-semibold text-warn">
            {isBn ? "ডেমো পোর্টাল · সরকারি কর্মকর্তা" : "Demo Portal · Government Officer"}
          </p>
          <h1 className="mt-3 text-2xl font-bold text-ink">
            {isBn ? "কর্মকর্তা লগইন" : "Officer Login"}
          </h1>

          <div className="mt-4 rounded-xl border border-line bg-cream p-3 text-xs">
            <button
              type="button"
              onClick={() => {
                setStaffId("OFF-101");
                setPassword("Officer@123");
              }}
              className="rounded-lg bg-brand-soft px-2.5 py-1 font-semibold text-brand-dark hover:bg-brand hover:text-white"
            >
              {isBn ? "ডেমো কর্মকর্তা পূরণ (OFF-101)" : "Fill Demo Officer (OFF-101)"}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="off-id" className="block text-xs font-semibold text-ink">
                {isBn ? "স্টাফ আইডি *" : "Staff ID *"}
              </label>
              <input
                id="off-id"
                type="text"
                required
                value={staffId}
                onChange={(e) => setStaffId(e.target.value)}
                placeholder="OFF-101"
                className="mt-1 w-full rounded-xl border border-line-strong bg-cream px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="off-pwd" className="block text-xs font-semibold text-ink">
                {isBn ? "পাসওয়ার্ড *" : "Password *"}
              </label>
              <div className="relative mt-1">
                <input
                  id="off-pwd"
                  type={showPwd ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-line-strong bg-cream px-3.5 py-2.5 pr-16 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-brand"
                >
                  {showPwd ? (isBn ? "লুকান" : "Hide") : isBn ? "দেখুন" : "Show"}
                </button>
              </div>
            </div>
            {error && <p role="alert" className="rounded-xl bg-danger-soft p-3 text-xs font-semibold text-danger">{error}</p>}
            <button type="submit" className="w-full rounded-full bg-brand py-2.5 text-sm font-semibold text-white hover:bg-brand-dark">
              {isBn ? "কর্মকর্তা পোর্টালে প্রবেশ করুন" : "Sign In to Officer Portal"}
            </button>
          </form>

          <p className="mt-5 text-center text-xs">
            <Link href="/login" className="font-semibold text-brand hover:underline">
              ← {isBn ? "নাগরিক লগইনে ফিরুন" : "Back to Citizen Login"}
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
