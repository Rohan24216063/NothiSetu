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
  const { db, setChallenge } = usePortal();
  const isBn = locale === "bn";

  const [idType, setIdType] = useState<"mobile" | "nid" | "brn">("nid");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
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
              ? "লাইভ সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।"
              : "Live API request failed. Please retry.",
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
      setError(
        isBn
          ? "পরিচয় বা পাসওয়ার্ড সঠিক নয়।"
          : "Invalid credentials.",
      );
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

  const fillDemo = (which: "rahima" | "shared") => {
    if (which === "rahima") {
      setIdType("nid");
      setIdentifier("1996100200301");
      setPassword("Password@123");
    } else {
      setIdType("mobile");
      setIdentifier("01711000011");
      setPassword("Password@123");
    }
  };

  return (
    <section className="py-12 sm:py-16">
      <div className="nx-container max-w-lg">
        <div className="rounded-[var(--radius-panel)] border border-line bg-paper p-6 sm:p-8 shadow-sm">
          <p className="inline-flex rounded-full bg-warn-soft px-3 py-1 text-xs font-semibold text-warn">
            {isBn ? "ডেমো লগইন · নাগরিক পোর্টাল" : "Demo Login · Citizen Portal"}
          </p>
          <h1 className="mt-3 text-2xl font-bold text-ink">
            {isBn ? "নাগরিক লগইন" : "Citizen Login"}
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            {isBn
              ? "মোবাইল, NID বা BRN এবং পাসওয়ার্ড দিয়ে প্রবেশ করুন।"
              : "Sign in with your mobile, NID, or BRN and password."}
          </p>

          {/* Demo quick-fill helper */}
          <div className="mt-4 rounded-xl border border-line bg-cream p-3 text-xs">
            <p className="font-semibold text-ink mb-2">
              {isBn ? "ডেমো অ্যাকাউন্ট (দ্রুত পূরণ):" : "Demo Accounts (Quick Fill):"}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fillDemo("rahima")}
                className="rounded-lg bg-brand-soft px-2.5 py-1 font-semibold text-brand-dark hover:bg-brand hover:text-white"
              >
                {isBn ? "রহিমা আক্তার (NID)" : "Rahima Akter (NID)"}
              </button>
              <button
                type="button"
                onClick={() => fillDemo("shared")}
                className="rounded-lg bg-info-soft px-2.5 py-1 font-semibold text-info hover:bg-info hover:text-white"
              >
                {isBn ? "শেয়ার্ড মোবাইল (০১৭১১০০০০১১)" : "Shared Mobile (01711000011)"}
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
