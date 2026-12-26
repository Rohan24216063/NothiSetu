"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { API_MODE, nothiSetuApi } from "@/lib/api/client";
import { useLanguage } from "@/lib/i18n/language-provider";
import { usePortal } from "@/lib/portal-context";

export default function AdminLoginPage() {
  const router = useRouter();
  const { locale } = useLanguage();
  const { db, setSession } = usePortal();
  const isBn = locale === "bn";

  const [staffId, setStaffId] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const performAdminLogin = async (id: string, pwd: string) => {
    setError("");
    setLoading(true);
    try {
      if (API_MODE === "live") {
        const res = await nothiSetuApi.staffLogin({
          staffId: id.trim(),
          password: pwd,
          role: "admin",
        });
        setSession({
          role: "admin",
          userId: res.userId,
          nameBn: res.nameBn,
          nameEn: res.nameEn,
        });
        router.push("/admin");
        return;
      }
      const admin = db.staff.find(
        (s) => s.role === "admin" && s.staffId === id.trim() && s.password === pwd,
      );
      if (!admin) {
        setError(isBn ? "অ্যাডমিন আইডি বা পাসওয়ার্ড সঠিক নয়।" : "Invalid admin credentials.");
        return;
      }
      setSession({
        role: "admin",
        userId: admin.id,
        nameBn: admin.nameBn,
        nameEn: admin.nameEn,
      });
      router.push("/admin");
    } catch {
      setError(isBn ? "অ্যাডমিন আইডি বা পাসওয়ার্ড সঠিক নয়।" : "Invalid admin credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await performAdminLogin(staffId, password);
  };

  return (
    <section className="py-12 sm:py-16">
      <div className="nx-container max-w-lg">
        <div className="rounded-[var(--radius-panel)] border border-line bg-paper p-6 sm:p-8 shadow-sm">
          <p className="inline-flex rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-dark">
            {isBn ? "নথিসেতু · সিস্টেম অ্যাডমিন পোর্টাল" : "NothiSetu · System Admin Portal"}
          </p>
          <h1 className="mt-3 text-2xl font-bold text-ink">
            {isBn ? "অ্যাডমিন লগইন" : "Admin Login"}
          </h1>

          <div className="mt-4 rounded-xl border border-line bg-cream p-3.5 text-xs">
            <button
              type="button"
              disabled={loading}
              onClick={() => performAdminLogin("ADM-001", "Admin@123")}
              className="rounded-xl bg-brand px-3.5 py-2 font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
            >
              {loading
                ? isBn ? "লগইন হচ্ছে..." : "Signing in..."
                : isBn ? "এক-ক্লিকে অ্যাডমিন লগইন (ADM-001)" : "One-Click Admin Login (ADM-001)"}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="adm-id" className="block text-xs font-semibold text-ink">
                {isBn ? "অ্যাডমিন আইডি *" : "Admin ID *"}
              </label>
              <input
                id="adm-id"
                type="text"
                required
                value={staffId}
                onChange={(e) => setStaffId(e.target.value)}
                placeholder="ADM-001"
                className="mt-1 w-full rounded-xl border border-line-strong bg-cream px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="adm-pwd" className="block text-xs font-semibold text-ink">
                {isBn ? "পাসওয়ার্ড *" : "Password *"}
              </label>
              <input
                id="adm-pwd"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-xl border border-line-strong bg-cream px-3.5 py-2.5 text-sm"
              />
            </div>
            {error && <p role="alert" className="rounded-xl bg-danger-soft p-3 text-xs font-semibold text-danger">{error}</p>}
            <button type="submit" disabled={loading} className="w-full rounded-full bg-brand py-2.5 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60">
              {isBn ? "অ্যাডমিন পোর্টালে প্রবেশ করুন" : "Sign In to Admin Portal"}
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
