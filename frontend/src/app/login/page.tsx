"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { API_MODE, ApiError, nothiSetuApi } from "@/lib/api/client";
import { useLanguage } from "@/lib/i18n/language-provider";
import { normalizeDigits } from "@/lib/mock-store";
import { usePortal } from "@/lib/portal-context";

export default function LoginPage() {
  const router = useRouter();
  const { locale } = useLanguage();
  const { db, setChallenge, setSession } = usePortal();
  const isBn = locale === "bn";

  const [idType, setIdType] = useState<"mobile" | "nid" | "brn">("nid");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loadingRole, setLoadingRole] = useState<"citizen" | "officer" | "admin" | null>(null);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const norm = normalizeDigits(identifier);

    if (API_MODE === "live") {
      try {
        const res = await nothiSetuApi.loginStart({
          identifierType: idType,
          identifier: norm,
          password,
        });
        setChallenge({
          type: "login",
          flowId: res.flowId,
          identifierType: idType,
          identifier: norm,
          citizenId: res.citizenId,
          maskedPhone: res.maskedMobile,
        });
        router.push(res.nextStep === "identify" ? "/login/identify" : "/login/verify-phone");
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          setError(isBn ? "পরিচয় বা পাসওয়ার্ড সঠিক নয়।" : "Invalid credentials.");
        } else {
          setError(
            isBn
              ? "সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।"
              : "Server request failed. Please retry.",
          );
        }
      }
      return;
    }

    const matches = db.citizens.filter((c) => {
      if (c.password !== password) return false;
      if (idType === "mobile") return c.verifiedMobile === norm;
      if (idType === "nid") return c.nid === norm;
      return c.brn === norm;
    });

    if (matches.length === 0) {
      setError(isBn ? "পরিচয় বা পাসওয়ার্ড সঠিক নয়।" : "Invalid credentials.");
      return;
    }

    if (matches.length > 1) {
      setChallenge({
        type: "login",
        identifierType: idType,
        identifier: norm,
        candidateCitizenIds: matches.map((m) => m.citizenId),
      });
      router.push("/login/identify");
      return;
    }

    const citizen = matches[0];
    setChallenge({
      type: "login",
      identifierType: idType,
      identifier: norm,
      citizenId: citizen.citizenId,
      maskedPhone: citizen.maskedMobile,
    });
    router.push("/login/verify-phone");
  };

  const handleOneClickCitizen = async () => {
    setError("");
    setLoadingRole("citizen");
    try {
      if (API_MODE === "live") {
        const start = await nothiSetuApi.loginStart({
          identifierType: "nid",
          identifier: "1000000000",
          password: "Password@123",
        });
        await nothiSetuApi.loginVerifyPhone({
          flowId: start.flowId,
          middleSeven: "7100000",
        });
        const verified = await nothiSetuApi.loginVerifyOtp({
          flowId: start.flowId,
          otp: "123456",
        });
        setChallenge(null);
        setSession({
          role: "citizen",
          userId: verified.citizenId,
          nameBn: verified.citizenId,
          nameEn: verified.citizenId,
          consentRequired: verified.consentRequired,
          sessionToken: verified.sessionToken,
        });
        router.push(verified.consentRequired ? "/consent" : "/dashboard");
      } else {
        const citizen = db.citizens[0];
        setChallenge(null);
        setSession({
          role: "citizen",
          userId: citizen.citizenId,
          nameBn: citizen.nameBn,
          nameEn: citizen.nameEn,
          consentRequired: false,
        });
        router.push("/dashboard");
      }
    } catch {
      setError(
        isBn
          ? "নাগরিক এক-ক্লিক লগইন ব্যর্থ হয়েছে। ব্যাকএন্ড চালু আছে কিনা নিশ্চিত করুন।"
          : "One-click citizen login failed. Please verify backend connectivity.",
      );
    } finally {
      setLoadingRole(null);
    }
  };

  const handleOneClickStaff = async (role: "officer" | "admin") => {
    setError("");
    setLoadingRole(role);
    const staffId = role === "officer" ? "OFF-101" : "ADM-001";
    const staffPwd = role === "officer" ? "Officer@123" : "Admin@123";
    try {
      if (API_MODE === "live") {
        const res = await nothiSetuApi.staffLogin({
          staffId,
          password: staffPwd,
          role,
        });
        setSession({
          role,
          userId: res.userId,
          nameBn: res.nameBn,
          nameEn: res.nameEn,
        });
        router.push(role === "officer" ? "/officer" : "/admin");
      } else {
        const staff = db.staff.find((s) => s.role === role);
        if (!staff) throw new Error("Staff not found");
        setSession({
          role,
          userId: staff.id,
          nameBn: staff.nameBn,
          nameEn: staff.nameEn,
        });
        router.push(role === "officer" ? "/officer" : "/admin");
      }
    } catch {
      setError(
        isBn
          ? "কর্মকর্তা/অ্যাডমিন এক-ক্লিক লগইন ব্যর্থ হয়েছে।"
          : "One-click staff login failed.",
      );
    } finally {
      setLoadingRole(null);
    }
  };

  return (
    <section className="py-12 sm:py-16">
      <div className="nx-container max-w-lg">
        <div className="rounded-[var(--radius-panel)] border border-line bg-paper p-6 sm:p-8 shadow-sm">
          <p className="inline-flex rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-dark">
            {isBn ? "নথিসেতু · নাগরিক পোর্টাল" : "NothiSetu · Citizen Portal"}
          </p>
          <h1 className="mt-3 text-2xl font-bold text-ink">
            {isBn ? "নাগরিক লগইন" : "Citizen Login"}
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            {isBn
              ? "মোবাইল, NID বা BRN এবং পাসওয়ার্ড দিয়ে প্রবেশ করুন, অথবা নিচের এক-ক্লিক বাটন ব্যবহার করুন।"
              : "Sign in with your mobile, NID, or BRN and password, or use one-click sign-in below."}
          </p>

          {/* One-click live database login */}
          <div className="mt-4 rounded-xl border border-line bg-cream p-3.5 text-xs">
            <p className="font-semibold text-ink mb-2.5">
              {isBn ? "দ্রুত এক-ক্লিক লগইন (ডাটাবেস অ্যাকাউন্ট):" : "Quick One-Click Sign-In (Database Accounts):"}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                disabled={loadingRole !== null}
                onClick={handleOneClickCitizen}
                className="rounded-xl bg-brand px-3 py-2 font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
              >
                {loadingRole === "citizen"
                  ? isBn ? "লগইন হচ্ছে..." : "Signing in..."
                  : isBn ? "নাগরিক লগইন" : "Citizen Login"}
              </button>
              <button
                type="button"
                disabled={loadingRole !== null}
                onClick={() => handleOneClickStaff("officer")}
                className="rounded-xl bg-info px-3 py-2 font-semibold text-white hover:opacity-90 disabled:opacity-60"
              >
                {loadingRole === "officer"
                  ? isBn ? "লগইন হচ্ছে..." : "Signing in..."
                  : isBn ? "সরকারি কর্মকর্তা" : "Govt Officer"}
              </button>
              <button
                type="button"
                disabled={loadingRole !== null}
                onClick={() => handleOneClickStaff("admin")}
                className="rounded-xl border border-line-strong bg-paper px-3 py-2 font-semibold text-ink hover:bg-brand-soft disabled:opacity-60"
              >
                {loadingRole === "admin"
                  ? isBn ? "লগইন হচ্ছে..." : "Signing in..."
                  : isBn ? "সিস্টেম অ্যাডমিন" : "System Admin"}
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-3 gap-2">
              {(["nid", "brn", "mobile"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setIdType(t)}
                  className={`rounded-xl border py-2 text-xs font-semibold ${
                    idType === t
                      ? "border-brand bg-brand text-white"
                      : "border-line-strong bg-cream text-ink"
                  }`}
                >
                  {t === "nid" ? "NID" : t === "brn" ? "BRN" : isBn ? "মোবাইল" : "Mobile"}
                </button>
              ))}
            </div>

            <div>
              <label htmlFor="login-id" className="block text-xs font-semibold text-ink">
                {idType === "nid"
                  ? "NID *"
                  : idType === "brn"
                    ? "BRN *"
                    : isBn
                      ? "মোবাইল নম্বর *"
                      : "Mobile Number *"}
              </label>
              <input
                id="login-id"
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="mt-1 w-full rounded-xl border border-line-strong bg-cream px-3.5 py-2.5 text-sm text-ink"
              />
            </div>

            <div>
              <label htmlFor="login-pwd" className="block text-xs font-semibold text-ink">
                {isBn ? "পাসওয়ার্ড *" : "Password *"}
              </label>
              <div className="relative mt-1">
                <input
                  id="login-pwd"
                  type={showPwd ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-line-strong bg-cream px-3.5 py-2.5 pr-16 text-sm text-ink"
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

            {error && (
              <p role="alert" className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-xs font-semibold text-danger">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-full bg-brand py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
            >
              {isBn ? "পরবর্তী ধাপে যান" : "Continue"}
            </button>
          </form>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
            <Link href="/recover" className="font-semibold text-brand hover:underline">
              {isBn ? "পাসওয়ার্ড ভুলে গেছেন?" : "Forgot password?"}
            </Link>
            <Link href="/register" className="font-semibold text-brand hover:underline">
              {isBn ? "নতুন নিবন্ধন" : "Register"}
            </Link>
          </div>
          <div className="mt-4 pt-4 border-t border-line flex justify-center gap-4 text-xs">
            <Link href="/officer/login" className="text-muted hover:text-brand font-medium">
              {isBn ? "কর্মকর্তা লগইন →" : "Officer Login →"}
            </Link>
            <Link href="/admin/login" className="text-muted hover:text-brand font-medium">
              {isBn ? "অ্যাডমিন লগইন →" : "Admin Login →"}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
