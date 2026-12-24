"use client";
import { useState, useEffect, useRef, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  Fingerprint,
  Smartphone,
  MessageSquare,
  LockKeyhole,
  CircleCheck,
} from "lucide-react";
import {
  AuthShell,
  IDSelect,
  PasswordInput,
  useLanguage,
} from "../../components/DemoUI";
import {
  normalizeDigits,
  validID,
  validMobile,
  passwordScore,
  register,
  accounts,
  type IDType,
} from "../../lib/demo-auth";
export default function Register() {
  const { en, t, toggle } = useLanguage();
  const router = useRouter();
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0),
    [type, setType] = useState<IDType>("birth"),
    [id, setID] = useState(""),
    [mobile, setMobile] = useState(""),
    [code, setCode] = useState(""),
    [otp, setOtp] = useState(""),
    [expiry, setExpiry] = useState(0),
    [count, setCount] = useState(0),
    [attempts, setAttempts] = useState(0),
    [password, setPassword] = useState(""),
    [confirm, setConfirm] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [done, setDone] = useState(false);
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  const focusRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (count <= 0) return;
    const timer = setTimeout(() => setCount(count - 1), 1000);
    return () => clearTimeout(timer);
  }, [count]);
  useEffect(() => {
    focusRef.current?.focus();
  }, [step]);
  useEffect(() => {
    if (!done) return;
    const timer = setTimeout(
      () =>
        router.push(
          `/login?type=${type}&id=${encodeURIComponent(id)}&registered=1`,
        ),
      1600,
    );
    return () => clearTimeout(timer);
  }, [done, router, type, id]);
  const tips = [
    t(
      "প্রথমে একটি পরিচয়ের ধরন বেছে নিন। পরীক্ষার জন্য কাল্পনিক নম্বর ব্যবহার করুন।",
      "Choose an identity type. Use fictional numbers to try the demo.",
    ),
    t(
      "এবার একটি কাল্পনিক মোবাইল নম্বর দিন। আমরা কোনো SMS পাঠাব না।",
      "Add a fictional mobile number. We won’t send an SMS.",
    ),
    t(
      "নিচে দেখানো ডেমো OTP ছয়টি ঘরে লিখুন। আমি এখানেই আছি!",
      "Type the demo OTP shown below into the six boxes. I’m right here!",
    ),
    t(
      "একটি নতুন টেস্ট পাসওয়ার্ড দিন। আপনার আসল পাসওয়ার্ড ব্যবহার করবেন না।",
      "Create a new test password. Never use your real password here.",
    ),
  ];
  const labels = [
    t("পরিচয়", "Identity"),
    t("মোবাইল", "Mobile"),
    t("OTP যাচাই", "Verify OTP"),
    t("পাসওয়ার্ড", "Password"),
  ];
  const sendOTP = () => {
    const a = new Uint32Array(1);
    crypto.getRandomValues(a);
    setCode(String(100000 + (a[0] % 900000)));
    setOtp("");
    setCount(30);
    setAttempts(0);
    setExpiry(Date.now() + 300000);
    setError("");
    setStep(2);
    setTimeout(() => boxes.current[0]?.focus(), 100);
  };
  const next = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (step === 0) {
      if (!validID(type, id)) {
        setError(
          type === "nid"
            ? t(
                "এনআইডি নম্বর ১০ বা ১৭ সংখ্যার হতে হবে।",
                "NID must have 10 or 17 digits.",
              )
            : t(
                "জন্মনিবন্ধন নম্বর ১৭ সংখ্যার হতে হবে।",
                "Birth registration must have 17 digits.",
              ),
        );
        return;
      }
      try {
        if (
          accounts().some((a) => a.id === id && a.type === type) ||
          (type === "nid" && id === "1234567890")
        ) {
          setError(
            t(
              "এই নম্বরে অ্যাকাউন্ট আছে। লগইন করুন।",
              "An account already exists. Please log in.",
            ),
          );
          return;
        }
      } catch {
        setError(
          t("ব্রাউজারের স্টোরেজ চালু করুন।", "Please enable browser storage."),
        );
        return;
      }
      setStep(1);
    } else if (step === 1) {
      if (!validMobile(mobile)) {
        setError(
          t(
            "মোবাইল নম্বর 01 দিয়ে শুরু, মোট ১১ সংখ্যার হতে হবে।",
            "Mobile must be 11 digits starting with 01.",
          ),
        );
        return;
      }
      sendOTP();
    } else if (step === 2) {
      if (Date.now() > expiry) {
        setError(
          t("OTP-এর মেয়াদ শেষ। আবার OTP নিন।", "OTP expired. Please resend."),
        );
        return;
      }
      if (attempts >= 5) {
        setError(
          t(
            "৫ বার চেষ্টা হয়েছে। নতুন OTP নিন।",
            "Too many attempts. Resend a new OTP.",
          ),
        );
        return;
      }
      if (otp !== code) {
        setAttempts(attempts + 1);
        setError(
          t(
            "OTP সঠিক নয়। ডেমো ব্যানারের কোডটি দিন।",
            "Incorrect OTP. Enter the code in the demo banner.",
          ),
        );
        return;
      }
      setStep(3);
    } else {
      if (password.length < 8 || passwordScore(password) < 3) {
        setError(
          t(
            "কমপক্ষে ৮ অক্ষর ও বড়/ছোট হাতের অক্ষর, সংখ্যা, চিহ্নের অন্তত ২ ধরন রাখুন।",
            "Use 8+ characters and at least two of: mixed case, numbers, symbols.",
          ),
        );
        return;
      }
      if (password !== confirm) {
        setError(t("দুই পাসওয়ার্ড মিলছে না।", "Passwords do not match."));
        return;
      }
      setBusy(true);
      try {
        await register({ type, id, mobile }, password);
        setDone(true);
        setPassword("");
        setConfirm("");
      } catch (e) {
        setError(
          e instanceof Error && e.message === "duplicate"
            ? t(
                "এই নম্বরে অ্যাকাউন্ট আছে। লগইন করুন।",
                "This account already exists. Log in.",
              )
            : t(
                "সংরক্ষণ করা যায়নি। ব্রাউজারের স্টোরেজ অনুমতি পরীক্ষা করুন।",
                "Could not save. Check browser storage permissions.",
              ),
        );
      } finally {
        setBusy(false);
      }
    }
  };
  const score = passwordScore(password);
  const Icons = [Fingerprint, Smartphone, MessageSquare, LockKeyhole];
  return (
    <AuthShell
      en={en}
      toggle={toggle}
      tip={
        done
          ? t(
              "দারুণ! আপনার ডেমো অ্যাকাউন্ট তৈরি। এবার লগইন করুন।",
              "All set! Your demo account is ready. Time to log in.",
            )
          : tips[step]
      }
    >
      <AnimatePresence mode="wait">
        {done ? (
          <motion.div
            className="ns-success"
            key="done"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring" }}
            >
              <CircleCheck size={54} />
            </motion.span>
            <h2>{t("অ্যাকাউন্ট তৈরি হয়েছে!", "You’re all set!")}</h2>
            <p>
              {t("লগইন পেইজে নিয়ে যাচ্ছি…", "Taking you to the login page…")}
            </p>
            <Link className="ns-primary" href={`/login?type=${type}&id=${id}`}>
              {t("লগইন করুন", "Log in")}
              <ArrowRight size={17} />
            </Link>
          </motion.div>
        ) : (
          <motion.div
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="ns-form-kicker">
              <Fingerprint size={17} />
              {t("আপনার যাত্রা শুরু হোক", "YOUR JOURNEY STARTS HERE")}
            </div>
            <h2 className="ns-title">
              {t("নতুন অ্যাকাউন্ট তৈরি করুন", "Create your account")}
            </h2>
            <p className="ns-subtitle">
              {t(
                "চারটি ছোট ধাপ। একটি সহজ শুরু।",
                "Four small steps. One simple beginning.",
              )}
            </p>
            <div className="ns-stepper">
              {labels.map((l, i) => {
                const Icon = Icons[i];
                return (
                  <div
                    key={i}
                    className={`ns-step ${step >= i ? "active" : ""} ${step > i ? "complete" : ""}`}
                    aria-current={step === i ? "step" : undefined}
                  >
                    <span>
                      {step > i ? <Check size={16} /> : <Icon size={16} />}
                    </span>
                    <small>{l}</small>
                  </div>
                );
              })}
            </div>
            <div className="ns-step-track">
              <motion.i animate={{ width: `${(step + 1) * 25}%` }} />
            </div>
            <form onSubmit={next} noValidate>
              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={reduce ? false : { opacity: 0, x: 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="ns-step-heading">
                    <small>
                      {t(`ধাপ ${step + 1} / ৪`, `STEP ${step + 1} OF 4`)}
                    </small>
                    <h3 tabIndex={-1} ref={focusRef}>
                      {
                        [
                          t("আপনার পরিচয় বেছে নিন", "Choose your identity"),
                          t("মোবাইল নম্বর দিন", "Add a mobile number"),
                          t("OTP দিয়ে যাচাই করুন", "Verify with your OTP"),
                          t("পাসওয়ার্ড সেট করুন", "Set your password"),
                        ][step]
                      }
                    </h3>
                  </div>
                  {step === 0 && (
                    <>
                      <IDSelect
                        en={en}
                        type={type}
                        setType={(v) => {
                          setType(v);
                          setID("");
                          setError("");
                        }}
                      />
                      <label className="ns-field" htmlFor="identity">
                        <span>
                          {type === "nid"
                            ? t("এনআইডি নম্বর", "NID number")
                            : t(
                                "জন্মনিবন্ধন নম্বর",
                                "Birth registration number",
                              )}
                        </span>
                        <input
                          id="identity"
                          inputMode="numeric"
                          autoComplete="off"
                          value={id}
                          maxLength={17}
                          onChange={(e) =>
                            setID(
                              normalizeDigits(e.target.value).replace(
                                /\D/g,
                                "",
                              ),
                            )
                          }
                          placeholder={
                            type === "nid" ? "1234567891" : "20001234567890123"
                          }
                          aria-describedby="id-help"
                        />
                        <small id="id-help">
                          {type === "nid"
                            ? t(
                                "১০ বা ১৭ সংখ্যা · বাংলা বা ইংরেজি",
                                "10 or 17 digits · Bangla or English",
                              )
                            : t(
                                "১৭ সংখ্যা · বাংলা বা ইংরেজি",
                                "17 digits · Bangla or English",
                              )}
                        </small>
                      </label>
                    </>
                  )}
                  {step === 1 && (
                    <>
                      <label className="ns-field" htmlFor="mobile">
                        <span>{t("মোবাইল নম্বর", "Mobile number")}</span>
                        <div className="ns-phone">
                          <span>🇧🇩 +88</span>
                          <input
                            id="mobile"
                            type="tel"
                            autoComplete="off"
                            inputMode="numeric"
                            value={mobile}
                            maxLength={11}
                            onChange={(e) =>
                              setMobile(
                                normalizeDigits(e.target.value).replace(
                                  /\D/g,
                                  "",
                                ),
                              )
                            }
                            placeholder="01XXXXXXXXX"
                          />
                        </div>
                        <small>
                          {t(
                            "কাল্পনিক নম্বর ব্যবহার করুন। কোনো SMS যাবে না।",
                            "Use a fictional number. No SMS will be sent.",
                          )}
                        </small>
                      </label>
                      <div className="ns-soft-box">
                        <Smartphone size={19} />
                        {t(
                          "পরের ধাপে ডেমো OTP স্ক্রিনেই দেখানো হবে।",
                          "Your demo OTP will appear on the next screen.",
                        )}
                      </div>
                    </>
                  )}
                  {step === 2 && (
                    <>
                      <p className="ns-otp-caption">
                        {t("নমুনা মোবাইল:", "Sample mobile:")}{" "}
                        {mobile.slice(0, 3)}••••{mobile.slice(-4)}
                      </p>
                      <div className="ns-otp-banner" role="status">
                        <span>
                          {t("ডেমো OTP", "DEMO OTP")}
                          <small>
                            {t(
                              "আসল SMS নয় · মেয়াদ ৫ মিনিট",
                              "No real SMS · expires in 5 minutes",
                            )}
                          </small>
                        </span>
                        <strong data-testid="demo-otp">{code}</strong>
                      </div>
                      <div
                        className="ns-otp-inputs"
                        role="group"
                        aria-label="OTP"
                      >
                        {Array.from({ length: 6 }, (_, i) => (
                          <input
                            key={i}
                            ref={(el) => {
                              boxes.current[i] = el;
                            }}
                            aria-label={`${en ? "OTP digit" : "OTP সংখ্যা"} ${i + 1}`}
                            inputMode="numeric"
                            autoComplete={i === 0 ? "one-time-code" : "off"}
                            value={otp[i] || ""}
                            maxLength={6}
                            onPaste={(e) => {
                              e.preventDefault();
                              const v = normalizeDigits(
                                e.clipboardData.getData("text"),
                              )
                                .replace(/\D/g, "")
                                .slice(0, 6);
                              setOtp(v);
                              boxes.current[Math.min(v.length, 5)]?.focus();
                            }}
                            onChange={(e) => {
                              const v = normalizeDigits(e.target.value).replace(
                                /\D/g,
                                "",
                              );
                              if (v.length > 1) {
                                setOtp(v.slice(0, 6));
                                boxes.current[Math.min(v.length, 5)]?.focus();
                                return;
                              }
                              const arr = Array.from(
                                { length: 6 },
                                (_, j) => otp[j] || " ",
                              );
                              arr[i] = v || " ";
                              setOtp(arr.join("").trimEnd());
                              if (v) boxes.current[i + 1]?.focus();
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Backspace" && !otp[i])
                                boxes.current[i - 1]?.focus();
                              if (e.key === "ArrowLeft")
                                boxes.current[i - 1]?.focus();
                              if (e.key === "ArrowRight")
                                boxes.current[i + 1]?.focus();
                            }}
                          />
                        ))}
                      </div>
                      <button
                        className="ns-resend"
                        type="button"
                        disabled={count > 0}
                        onClick={sendOTP}
                      >
                        {count > 0
                          ? t(
                              `আবার পাঠান (${count} সেকেন্ড)`,
                              `Resend in ${count}s`,
                            )
                          : t("আবার OTP নিন", "Resend OTP")}
                      </button>
                    </>
                  )}
                  {step === 3 && (
                    <>
                      <PasswordInput
                        id="register-password"
                        label={t("পাসওয়ার্ড", "Password")}
                        value={password}
                        onChange={setPassword}
                        en={en}
                      />
                      <div className="ns-strength">
                        <div>
                          {[1, 2, 3, 4].map((n) => (
                            <i
                              key={n}
                              style={{
                                background:
                                  score >= n
                                    ? score >= 3
                                      ? "#2e8564"
                                      : "#d5a44b"
                                    : undefined,
                              }}
                            />
                          ))}
                        </div>
                        <small>
                          {password
                            ? [
                                t("খুব দুর্বল", "Very weak"),
                                t("দুর্বল", "Weak"),
                                t("মোটামুটি", "Fair"),
                                t("ভালো", "Good"),
                                t("শক্তিশালী", "Strong"),
                              ][score]
                            : t(
                                "কমপক্ষে ৮ অক্ষর · অক্ষর, সংখ্যা ও চিহ্ন মিলিয়ে দিন",
                                "8+ characters · combine letters, numbers & symbols",
                              )}
                        </small>
                      </div>
                      <PasswordInput
                        id="confirm-password"
                        label={t("আবার পাসওয়ার্ড দিন", "Confirm password")}
                        value={confirm}
                        onChange={setConfirm}
                        en={en}
                        confirm
                      />
                      {confirm && (
                        <small
                          className={
                            confirm === password ? "ns-match" : "ns-no-match"
                          }
                        >
                          {confirm === password
                            ? t("✓ পাসওয়ার্ড মিলেছে", "✓ Passwords match")
                            : t("পাসওয়ার্ড মিলছে না", "Passwords don’t match")}
                        </small>
                      )}
                    </>
                  )}
                </motion.div>
              </AnimatePresence>
              {error && (
                <div role="alert" className="ns-error">
                  {error}
                </div>
              )}
              <button className="ns-primary" disabled={busy} type="submit">
                {busy
                  ? t("তৈরি হচ্ছে…", "Creating…")
                  : step === 1
                    ? t("OTP পাঠান", "Send OTP")
                    : step === 2
                      ? t("যাচাই করুন", "Verify OTP")
                      : step === 3
                        ? t("রেজিস্ট্রেশন সম্পন্ন করুন", "Create demo account")
                        : t("পরবর্তী ধাপ", "Continue")}
                <ArrowRight size={17} />
              </button>
              {step > 0 && (
                <button
                  type="button"
                  className="ns-resend"
                  onClick={() => {
                    setError("");
                    setStep(step - 1);
                    if (step === 3) {
                      setOtp("");
                      setCode("");
                      setCount(0);
                      setStep(1);
                    }
                  }}
                >
                  <ArrowLeft size={13} />
                  {t("আগের ধাপ", "Previous step")}
                </button>
              )}
            </form>
            <div className="ns-form-switch">
              {t("আগেই অ্যাকাউন্ট আছে?", "Already have an account?")}{" "}
              <Link href="/login">
                {t("লগইন করুন", "Log in")} <ArrowRight size={13} />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </AuthShell>
  );
}
