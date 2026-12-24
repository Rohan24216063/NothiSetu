"use client";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Fingerprint, Sparkles, Check } from "lucide-react";
import {
  AuthShell,
  IDSelect,
  PasswordInput,
  useLanguage,
} from "../../components/DemoUI";
import {
  normalizeDigits,
  validID,
  signIn,
  type IDType,
} from "../../lib/demo-auth";
export default function Login() {
  const { en, t, toggle } = useLanguage();
  const router = useRouter();
  const [type, setType] = useState<IDType>("nid"),
    [id, setID] = useState(""),
    [password, setPassword] = useState(""),
    [remember, setRemember] = useState(false),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [registered, setRegistered] = useState(false);
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (p.get("type") === "birth") setType("birth");
    const n = normalizeDigits(p.get("id") || "");
    if (/^\d{10,17}$/.test(n)) setID(n);
    setRegistered(p.get("registered") === "1");
  }, []);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!validID(type, id)) {
      setError(
        t(
          "সঠিক জন্মনিবন্ধন (১৭ সংখ্যা) বা এনআইডি (১০/১৭ সংখ্যা) দিন।",
          "Enter a valid birth registration (17 digits) or NID (10/17 digits).",
        ),
      );
      return;
    }
    if (!password) {
      setError(t("পাসওয়ার্ড দিন।", "Please enter your password."));
      return;
    }
    setBusy(true);
    try {
      if (await signIn(type, id, password, remember))
        router.replace("/dashboard");
      else
        setError(
          t(
            "নম্বর বা পাসওয়ার্ড সঠিক নয়। আবার চেষ্টা করুন।",
            "Incorrect number or password. Please try again.",
          ),
        );
    } catch {
      setError(
        t(
          "লগইন করা যায়নি। ব্রাউজারের স্টোরেজ চালু করুন।",
          "Could not log in. Please enable browser storage.",
        ),
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <AuthShell
      en={en}
      toggle={toggle}
      login
      tip={t(
        "স্বাগতম! আপনার নথির গল্প যেখানে রেখেছিলেন, সেখান থেকেই শুরু হোক।",
        "Welcome back! Let’s pick up right where your document journey left off.",
      )}
    >
      <div className="ns-form-kicker">
        <Fingerprint size={17} />
        {t("আবার দেখা হলো", "GOOD TO SEE YOU AGAIN")}
      </div>
      <h2 className="ns-title">{t("ফিরে আসায় স্বাগতম!", "Welcome back!")}</h2>
      <p className="ns-subtitle">
        {t("আপনার নথি, আপনার নিজস্ব পরিসর।", "Your documents. Your own space.")}
      </p>
      {registered && (
        <div className="ns-login-success" role="status">
          <Check size={16} />
          {t(
            "রেজিস্ট্রেশন সফল! এখন পাসওয়ার্ড দিয়ে লগইন করুন।",
            "Registration complete! Log in with your password.",
          )}
        </div>
      )}
      <form onSubmit={submit} noValidate>
        <IDSelect
          type={type}
          setType={(v) => {
            setType(v);
            setID("");
            setError("");
          }}
          en={en}
        />
        <label className="ns-field" htmlFor="login-id">
          <span>
            {type === "nid"
              ? t("এনআইডি নম্বর", "NID number")
              : t("জন্মনিবন্ধন নম্বর", "Birth registration number")}
          </span>
          <input
            id="login-id"
            value={id}
            inputMode="numeric"
            maxLength={17}
            autoComplete="username"
            placeholder={type === "nid" ? "1234567890" : "20001234567890123"}
            onChange={(e) =>
              setID(normalizeDigits(e.target.value).replace(/\D/g, ""))
            }
          />
        </label>
        <PasswordInput
          id="login-password"
          label={t("পাসওয়ার্ড", "Password")}
          value={password}
          onChange={setPassword}
          en={en}
        />
        <label className="ns-remember">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
          />
          {t(
            "এই ব্রাউজারে মনে রাখুন (৩০ দিন)",
            "Remember in this browser (30 days)",
          )}
        </label>
        {error && (
          <div className="ns-error" role="alert">
            {error}
          </div>
        )}
        <button type="submit" className="ns-primary" disabled={busy}>
          {busy ? t("লগইন হচ্ছে…", "Signing in…") : t("লগইন করুন", "Log in")}
          <ArrowRight size={17} />
        </button>
      </form>
      <div className="ns-demo-account">
        <div>
          <Sparkles size={17} />
          <strong>
            {t(
              "ডেমো অ্যাকাউন্ট দিয়ে ঘুরে দেখুন",
              "Explore with a demo account",
            )}
          </strong>
        </div>
        <p>
          NID: <code>1234567890</code>
          <br />
          {t("পাসওয়ার্ড", "Password")}: <code>Demo@1234</code>
        </p>
        <button
          type="button"
          onClick={() => {
            setType("nid");
            setID("1234567890");
            setPassword("Demo@1234");
            setError("");
          }}
        >
          {t("ডেমো তথ্য বসান", "Fill demo details")}
          <ArrowRight size={14} />
        </button>
      </div>
      <div className="ns-form-switch">
        {t("নতুন এখানে?", "New here?")}{" "}
        <Link href="/register">
          {t("অ্যাকাউন্ট তৈরি করুন", "Create an account")}
          <ArrowRight size={13} />
        </Link>
      </div>
    </AuthShell>
  );
}
