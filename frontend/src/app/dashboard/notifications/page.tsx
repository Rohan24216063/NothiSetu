"use client";

import Link from "next/link";

import { PortalShell } from "@/components/layout/portal-shell";
import { useLanguage } from "@/lib/i18n/language-provider";
import { usePortal } from "@/lib/portal-context";

export default function CitizenNotificationsPage() {
  const { locale } = useLanguage();
  const { db, session, updateDb } = usePortal();
  const isBn = locale === "bn";

  const items = db.notifications.filter(
    (n) => n.recipientRole === "citizen" && n.recipientId === session?.userId,
  );

  const markRead = (id: string) => {
    updateDb((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n,
      ),
    }));
  };

  const markAllRead = () => {
    updateDb((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.recipientRole === "citizen" && n.recipientId === session?.userId
          ? { ...n, read: true }
          : n,
      ),
    }));
  };

  return (
    <PortalShell
      role="citizen"
      titleBn="নোটিফিকেশন"
      titleEn="Notifications"
      breadcrumbBn="নাগরিক পোর্টাল / নোটিফিকেশন"
      breadcrumbEn="Citizen Portal / Notifications"
      primaryAction={
        <button
          type="button"
          onClick={markAllRead}
          className="rounded-full border border-line-strong px-4 py-1.5 text-xs font-semibold text-ink hover:bg-brand-soft"
        >
          {isBn ? "সব পঠিত করুন" : "Mark all read"}
        </button>
      }
    >
      <div className="space-y-3">
        {items.length === 0 ? (
          <p className="text-sm text-muted">{isBn ? "কোনো নোটিফিকেশন নেই।" : "No notifications."}</p>
        ) : (
          items.map((n) => (
            <div
              key={n.id}
              className={`rounded-[var(--radius-card)] border p-4 flex flex-wrap items-center justify-between gap-3 ${
                n.read ? "border-line bg-paper" : "border-brand bg-brand-soft/30"
              }`}
            >
              <div>
                <p className="text-sm font-bold text-ink">{isBn ? n.titleBn : n.titleEn}</p>
                <p className="text-xs text-muted mt-0.5">{isBn ? n.bodyBn : n.bodyEn}</p>
                <p className="text-[11px] text-muted mt-1">{n.createdAt}</p>
              </div>
              <div className="flex items-center gap-2">
                {n.caseId && (
                  <Link
                    href={`/dashboard/applications/${n.caseId}`}
                    className="rounded-full bg-brand px-3.5 py-1.5 text-xs font-semibold text-white"
                  >
                    {isBn ? "কেস খুলুন" : "Open Case"}
                  </Link>
                )}
                {!n.read && (
                  <button
                    type="button"
                    onClick={() => markRead(n.id)}
                    className="rounded-full border border-line-strong px-3 py-1.5 text-xs font-semibold text-ink"
                  >
                    {isBn ? "পঠিত" : "Mark read"}
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </PortalShell>
  );
}
