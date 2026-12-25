"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

import { BrandMark } from "@/components/ui/brand-mark";
import { useLanguage } from "@/lib/i18n/language-provider";
import { usePortal } from "@/lib/portal-context";
import type { UserRole } from "@/lib/types";

interface NavItem {
  href: string;
  labelBn: string;
  labelEn: string;
  badge?: number;
}

const CITIZEN_NAV: NavItem[] = [
  { href: "/dashboard", labelBn: "ড্যাশবোর্ড", labelEn: "Dashboard" },
  { href: "/dashboard/profile", labelBn: "আমার প্রোফাইল", labelEn: "My Profile" },
  { href: "/dashboard/documents", labelBn: "আমার নথিসমূহ", labelEn: "My Documents" },
  { href: "/dashboard/family", labelBn: "আমার পরিবার", labelEn: "My Family" },
  { href: "/dashboard/verification", labelBn: "নথি যাচাই", labelEn: "Verification" },
  { href: "/dashboard/services", labelBn: "সেবাসমূহ", labelEn: "Services" },
  { href: "/dashboard/assistant", labelBn: "সেতু AI", labelEn: "Setu AI" },
  { href: "/dashboard/applications", labelBn: "আমার আবেদনসমূহ", labelEn: "Applications" },
  { href: "/dashboard/notifications", labelBn: "নোটিফিকেশন", labelEn: "Notifications" },
  { href: "/dashboard/settings", labelBn: "সেটিংস", labelEn: "Settings" },
];

const OFFICER_NAV: NavItem[] = [
  { href: "/officer", labelBn: "কর্মকর্তা ড্যাশবোর্ড", labelEn: "Officer Dashboard" },
  { href: "/officer/cases", labelBn: "নির্ধারিত আবেদন", labelEn: "Assigned Cases" },
  { href: "/officer/history", labelBn: "আবেদনের ইতিহাস", labelEn: "History" },
  { href: "/officer/analytics", labelBn: "বিশ্লেষণ", labelEn: "Analytics" },
];

const ADMIN_NAV: NavItem[] = [
  { href: "/admin", labelBn: "অ্যাডমিন ড্যাশবোর্ড", labelEn: "Admin Dashboard" },
  { href: "/admin/users", labelBn: "ব্যবহারকারী ও কর্মকর্তা", labelEn: "Users & Staff" },
  { href: "/admin/roles", labelBn: "ভূমিকা ও অনুমতি", labelEn: "Roles & Permissions" },
  { href: "/admin/documents", labelBn: "নথি রেজিস্ট্রি", labelEn: "Document Registry" },
  { href: "/admin/family", labelBn: "পারিবারিক অখণ্ডতা", labelEn: "Family Integrity" },
  { href: "/admin/ai", labelBn: "AI ব্যবস্থাপনা", labelEn: "AI Management" },
  { href: "/admin/knowledge", labelBn: "নলেজ বেস ও RAG", labelEn: "Knowledge & RAG" },
  { href: "/admin/mcp", labelBn: "MCP ব্যবস্থাপনা", labelEn: "MCP Management" },
  { href: "/admin/governance", labelBn: "গভর্ন্যান্স ও বরাদ্দ", labelEn: "Governance" },
  { href: "/admin/audit", labelBn: "অডিট লগ", labelEn: "Audit Logs" },
  { href: "/admin/analytics", labelBn: "সিস্টেম বিশ্লেষণ", labelEn: "Analytics" },
  { href: "/admin/settings", labelBn: "সিস্টেম সেটিংস", labelEn: "Settings & Health" },
];

export function PortalShell({
  role,
  titleBn,
  titleEn,
  breadcrumbBn,
  breadcrumbEn,
  primaryAction,
  children,
}: {
  role: UserRole;
  titleBn: string;
  titleEn: string;
  breadcrumbBn?: string;
  breadcrumbEn?: string;
  primaryAction?: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { locale, setLocale } = useLanguage();
  const { session, hydrated, logout, db } = usePortal();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isBn = locale === "bn";
  const navItems =
    role === "citizen" ? CITIZEN_NAV : role === "officer" ? OFFICER_NAV : ADMIN_NAV;

  const unreadCount = db.notifications.filter(
    (n) => n.recipientRole === role && n.recipientId === session?.userId && !n.read,
  ).length;

  const loginPath =
    role === "citizen" ? "/login" : role === "officer" ? "/officer/login" : "/admin/login";

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-cream p-8">
        <div className="nx-container animate-pulse space-y-4">
          <div className="h-10 w-56 rounded-xl bg-line" />
          <div className="h-40 rounded-2xl bg-line" />
        </div>
      </div>
    );
  }

  if (!session || session.role !== role) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-[var(--radius-panel)] border border-line bg-paper p-8 text-center shadow-sm">
          <p className="inline-flex rounded-full bg-warn-soft px-3 py-1 text-xs font-semibold text-warn">
            {isBn ? "প্রবেশাধিকার সংরক্ষিত (401/403)" : "Access Restricted (401/403)"}
          </p>
          <h1 className="mt-4 text-2xl font-bold text-ink">
            {isBn ? "এই পোর্টালে প্রবেশের জন্য লগইন করুন" : "Sign in to access this portal"}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {isBn
              ? "আপনার বর্তমান সেশনটি এই ভূমিকার জন্য অনুমোদিত নয় বা মেয়াদ শেষ হয়েছে।"
              : "Your current session is not authorized for this role or has expired."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href={loginPath}
              className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
            >
              {isBn ? "লগইন পেজে যান" : "Go to Login"}
            </Link>
            <Link
              href="/"
              className="rounded-full border border-line-strong px-5 py-2.5 text-sm font-semibold text-ink hover:bg-brand-soft"
            >
              {isBn ? "মূল পেজে ফিরুন" : "Back to Home"}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (role === "citizen" && session.consentRequired) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-[var(--radius-panel)] border border-line bg-paper p-8 text-center">
          <h1 className="text-xl font-bold text-ink">
            {isBn ? "আবশ্যিক সম্মতি প্রদান বাকি" : "Required Consent Pending"}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {isBn
              ? "ড্যাশবোর্ডে প্রবেশের আগে গোপনীয়তা ও তথ্য ব্যবহারের সম্মতি নিশ্চিত করুন।"
              : "Please review and accept required privacy consent before entering the dashboard."}
          </p>
          <Link
            href="/consent"
            className="mt-5 inline-flex rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
          >
            {isBn ? "সম্মতি পেজে যান" : "Go to Consent"}
          </Link>
        </div>
      </div>
    );
  }

  const handleLogout = () => {
    logout();
    router.push(loginPath);
  };

  const renderNav = (onNavigate?: () => void) => (
    <nav aria-label="Portal navigation" className="space-y-1">
      {navItems.map((item) => {
        const active =
          item.href === "/dashboard" || item.href === "/officer" || item.href === "/admin"
            ? pathname === item.href
            : pathname.startsWith(item.href);
        const showUnread = item.href.endsWith("/notifications") && unreadCount > 0;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
              active
                ? "bg-brand text-white"
                : "text-ink hover:bg-brand-soft hover:text-brand-dark"
            }`}
          >
            <span>{isBn ? item.labelBn : item.labelEn}</span>
            {showUnread && (
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                  active ? "bg-white text-brand" : "bg-danger text-white"
                }`}
              >
                {unreadCount}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-cream flex flex-col">
      {/* Demo Notice Strip */}
      <div className="bg-brand-dark text-white text-xs py-1.5 px-4 text-center">
        {isBn
          ? "ডেমো সংস্করণ · ৫,০০০ সিন্থেটিক নাগরিকের নমুনা সিস্টেম — বাস্তব সরকারি সেবা বা অনুমোদন নয়"
          : "DEMO MODE · 5,000 synthetic citizen dataset — not a real government service or official approval"}
      </div>

      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:w-64 lg:flex-col border-r border-line bg-paper p-4">
          <div className="flex items-center gap-2.5 px-2 py-1.5 mb-5">
            <BrandMark label="NothiSetu" wordmark={isBn ? "নথিসেতু" : "NothiSetu"} />
          </div>

          <div className="flex-1 overflow-y-auto">{renderNav()}</div>

          <div className="mt-4 pt-4 border-t border-line space-y-2">
            <div className="rounded-xl bg-cream px-3 py-2 text-xs">
              <p className="font-semibold text-ink truncate">
                {isBn ? session.nameBn : session.nameEn}
              </p>
              <p className="text-muted">{session.userId}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full rounded-xl border border-line-strong px-3 py-2 text-xs font-semibold text-danger hover:bg-danger-soft transition-colors"
            >
              {isBn ? "লগআউট" : "Logout"}
            </button>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {drawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-ink/40"
              onClick={() => setDrawerOpen(false)}
              aria-hidden="true"
            />
            <div className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-paper p-4 shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <BrandMark label="NothiSetu" wordmark={isBn ? "নথিসেতু" : "NothiSetu"} />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close menu"
                  className="rounded-lg p-1.5 text-ink hover:bg-brand-soft"
                >
                  ✕
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                {renderNav(() => setDrawerOpen(false))}
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="mt-4 w-full rounded-xl border border-line-strong px-3 py-2 text-xs font-semibold text-danger hover:bg-danger-soft"
              >
                {isBn ? "লগআউট" : "Logout"}
              </button>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur px-4 sm:px-6 py-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  aria-label="Open menu"
                  className="lg:hidden rounded-lg border border-line px-2.5 py-1.5 text-sm font-bold text-ink hover:bg-brand-soft"
                >
                  ☰
                </button>
                <div className="min-w-0">
                  {(breadcrumbBn || breadcrumbEn) && (
                    <p className="text-xs text-muted truncate">
                      {isBn ? breadcrumbBn : breadcrumbEn}
                    </p>
                  )}
                  <h1 className="text-lg sm:text-xl font-bold text-ink truncate">
                    {isBn ? titleBn : titleEn}
                  </h1>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLocale(isBn ? "en" : "bn")}
                  className="rounded-full border border-line-strong px-3 py-1.5 text-xs font-semibold text-ink hover:bg-brand-soft"
                >
                  {isBn ? "EN" : "বাংলা"}
                </button>
                {primaryAction}
              </div>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
