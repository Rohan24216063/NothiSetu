"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  LayoutDashboard,
  Files,
  Sparkles,
  GitBranch,
  LogOut,
  Menu,
  X,
  Bell,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import { DemoBrand, LanguageButton, useLanguage } from "./DemoUI";
import {
  getSession,
  signOut,
  maskID,
  type DemoSession,
} from "../lib/demo-auth";
import type { Bilingual } from "../lib/assistant";
export const citizenNav = [
  {
    href: "/dashboard",
    label: { bn: "ড্যাশবোর্ড", en: "Dashboard" },
    icon: LayoutDashboard,
  },
  {
    href: "/dashboard/documents",
    label: { bn: "আমার ডকুমেন্ট", en: "My documents" },
    icon: Files,
  },
  {
    href: "/dashboard/assistant",
    label: { bn: "AI সহকারী", en: "AI assistant" },
    icon: Sparkles,
  },
  {
    href: "/dashboard/family",
    label: { bn: "পরিবারের ট্রি", en: "Family tree" },
    icon: GitBranch,
  },
];
const Context = createContext<{
  session: DemoSession;
  en: boolean;
  t: (bn: string, en: string) => string;
} | null>(null);
export function useCitizen() {
  const value = useContext(Context);
  if (!value) throw new Error("CitizenShell missing");
  return value;
}
export function useDemoCollection<T>(suffix: string, seed: () => T[]) {
  const { session } = useCitizen();
  const key = `nothisetu:citizen:${suffix}:v1:${session.type}:${session.id}`;
  const [items, setItems] = useState<T[]>([]),
    [ready, setReady] = useState(false),
    [storageError, setStorageError] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      const data = raw ? JSON.parse(raw) : seed();
      if (!Array.isArray(data)) throw new Error("Invalid data");
      setItems(data);
    } catch {
      setItems(seed());
      setStorageError(true);
    }
    setReady(true);
  }, [key]);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(key, JSON.stringify(items));
    } catch {
      setStorageError(true);
    }
  }, [key, items, ready]);
  return { items, setItems, ready, storageError };
}
export function CitizenShell({ children }: { children: ReactNode }) {
  const { en, t, toggle } = useLanguage(),
    path = usePathname(),
    router = useRouter();
  const [session, setSession] = useState<DemoSession | null>(null),
    [menu, setMenu] = useState(false),
    [notification, setNotification] = useState(false),
    [error, setError] = useState("");
  const current = citizenNav.find((n) => n.href === path) || citizenNav[0];
  useEffect(() => {
    const check = () => {
      const s = getSession();
      if (!s) {
        setSession(null);
        router.replace("/login");
      } else setSession(s);
    };
    check();
    const timer = setInterval(check, 15000);
    window.addEventListener("storage", check);
    return () => {
      clearInterval(timer);
      window.removeEventListener("storage", check);
    };
  }, [router]);
  useEffect(() => {
    setMenu(false);
    setNotification(false);
  }, [path]);
  useEffect(() => {
    if (!menu) return;
    const listener = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenu(false);
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, [menu]);
  if (!session)
    return (
      <div className="ns-loading">
        <Sparkles size={30} />
        {t("আপনার পরিসর তৈরি হচ্ছে…", "Preparing your space…")}
      </div>
    );
  return (
    <Context.Provider value={{ session, en, t }}>
      <div
        className={`ns-app ns-workspace ns-citizen-shell ${en ? "english" : ""}`}
      >
        <AnimatePresence>
          {menu && (
            <motion.button
              className="ns-menu-scrim"
              aria-label={t("মেনু বন্ধ করুন", "Close menu")}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMenu(false)}
            />
          )}
        </AnimatePresence>
        <aside className={`ns-sidebar ${menu ? "open" : ""}`}>
          <div className="ns-sidebar-brand">
            <DemoBrand />
            <button
              className="ns-mobile-close"
              onClick={() => setMenu(false)}
              aria-label={t("মেনু বন্ধ করুন", "Close menu")}
            >
              <X size={20} />
            </button>
          </div>
          <div className="ns-workspace-label">
            {t("নাগরিকের পরিসর", "CITIZEN WORKSPACE")}
            <span>DEMO</span>
          </div>
          <nav aria-label={t("নাগরিক মেনু", "Citizen navigation")}>
            {citizenNav.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                aria-label={en ? n.label.en : n.label.bn}
                aria-current={path === n.href ? "page" : undefined}
                className={`ct-side-link ${path === n.href ? "active" : ""}`}
              >
                <n.icon size={18} />
                {en ? n.label.en : n.label.bn}
              </Link>
            ))}
          </nav>
          <div className="ns-sidebar-bottom">
            <div className="ns-sidebar-guide">
              <img src="/mascot/point.webp" alt="সেতু" />
              <p>
                {t(
                  "একটু একটু করে, সব নথি নির্ভুল হোক।",
                  "One step at a time, towards clearer documents.",
                )}
              </p>
            </div>
            <div className="ns-user">
              <span className="ns-user-avatar">{session.demo ? "র" : "ন"}</span>
              <div>
                <strong>
                  {session.demo
                    ? t("রাকিব হাসান", "Rakib Hasan")
                    : t("ডেমো নাগরিক", "Demo citizen")}
                </strong>
                <small>
                  {session.type === "nid" ? "NID" : "BRN"} ·{" "}
                  {maskID(session.id)}
                </small>
              </div>
            </div>
            <button
              className="ns-logout"
              onClick={() => {
                try {
                  signOut();
                  router.replace("/login");
                } catch {
                  setError(
                    t(
                      "ব্রাউজারের স্টোরেজ অনুমতি পরীক্ষা করুন।",
                      "Check browser storage permissions.",
                    ),
                  );
                }
              }}
            >
              <LogOut size={17} />
              {t("লগআউট করুন", "Log out")}
            </button>
            {error && (
              <p className="ct-storage-error" role="alert">
                {error}
              </p>
            )}
          </div>
        </aside>
        <div className="ns-workspace-main">
          <header className="ns-topbar">
            <button
              className="ns-hamburger"
              aria-label={t("মেনু খুলুন", "Open menu")}
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              <Menu size={22} />
            </button>
            <div className="ns-breadcrumb">
              {t("আমার পরিসর", "My workspace")}
              <ChevronRight size={13} />
              <strong>{en ? current.label.en : current.label.bn}</strong>
            </div>
            <div className="ns-topbar-actions">
              <LanguageButton en={en} toggle={toggle} />
              <div className="ns-notification-wrap">
                <button
                  className="ns-notification-button"
                  aria-label={t("নোটিফিকেশন", "Notifications")}
                  aria-expanded={notification}
                  onClick={() => setNotification(!notification)}
                >
                  <Bell size={19} />
                  <i />
                </button>
                {notification && (
                  <div className="ns-notification-popover">
                    <strong>
                      {t("নমুনা নোটিফিকেশন", "Sample notifications")}
                    </strong>
                    <p>
                      {t(
                        "SSC সনদে মায়ের নামের সম্ভাব্য অমিল দেখুন।",
                        "Review a possible mother’s-name discrepancy on SSC.",
                      )}
                    </p>
                    <Link href="/dashboard/documents">
                      {t("আমার ডকুমেন্ট দেখুন", "View my documents")} →
                    </Link>
                  </div>
                )}
              </div>
              <span className="ns-user-avatar small">
                {session.demo ? "র" : "ন"}
              </span>
            </div>
          </header>
          <main className="ns-dashboard-content">
            <div className="ns-demo-strip">
              <ShieldCheck size={14} />
              {t(
                "ডেমো নাগরিক পরিসর · সব নথি ও পারিবারিক তথ্য কাল্পনিক · আসল তথ্য দেবেন না",
                "DEMO CITIZEN WORKSPACE · Fictional documents & family · Do not enter real data",
              )}
            </div>
            {children}
            <footer className="ns-dashboard-footer">
              নথিসেতু ·{" "}
              {t(
                "স্বাধীন প্রোটোটাইপ, সরকারি সেবা নয়।",
                "Independent prototype. Not a government service.",
              )}
              <span>{t("সব তথ্য নমুনা", "SAMPLE DATA ONLY")}</span>
            </footer>
          </main>
        </div>
        <nav
          className="ct-bottom-nav"
          aria-label={t("মোবাইল নাগরিক মেনু", "Mobile citizen navigation")}
        >
          {citizenNav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-label={en ? n.label.en : n.label.bn}
              aria-current={path === n.href ? "page" : undefined}
              className={path === n.href ? "active" : ""}
            >
              <n.icon size={19} />
              <span>{en ? n.label.en : n.label.bn}</span>
            </Link>
          ))}
        </nav>
      </div>
    </Context.Provider>
  );
}
