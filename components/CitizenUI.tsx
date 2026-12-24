"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  X,
  Check,
  AlertTriangle,
  Clock,
  FileText,
  CreditCard,
  GraduationCap,
  Globe,
  Car,
  ArrowUpRight,
} from "lucide-react";
import type {
  CitizenDocument,
  DocumentStatus,
  DocumentType,
} from "../lib/citizen-data";
import { pick } from "../lib/assistant";
export const docIcons = {
  birth: FileText,
  nid: CreditCard,
  ssc: GraduationCap,
  hsc: GraduationCap,
  passport: Globe,
  driving: Car,
};
export function StatusBadge({
  status,
  en,
}: {
  status: DocumentStatus;
  en: boolean;
}) {
  const label =
    status === "ok"
      ? en
        ? "Consistent"
        : "ঠিক আছে"
      : status === "warning"
        ? en
          ? "Needs review"
          : "সতর্কতা"
        : status === "mismatch"
          ? en
            ? "Possible mismatch"
            : "সম্ভাব্য অমিল"
          : en
            ? "Not added"
            : "যোগ করা হয়নি";
  return (
    <span className={`ct-status ${status}`}>
      {status === "ok" ? (
        <Check size={12} />
      ) : status === "missing" ? (
        <Clock size={12} />
      ) : (
        <AlertTriangle size={12} />
      )}
      <span>{label}</span>
    </span>
  );
}
export function DocumentCard({
  doc,
  en,
  onClick,
}: {
  doc: CitizenDocument;
  en: boolean;
  onClick: () => void;
}) {
  const Icon = docIcons[doc.type];
  return (
    <button
      className={`ct-document ct-document-${doc.status}`}
      onClick={onClick}
      data-doc-type={doc.type}
    >
      <div className="ct-document-head">
        <span className={`ct-document-icon icon-${doc.type}`}>
          <Icon size={27} />
        </span>
        <StatusBadge status={doc.status} en={en} />
      </div>
      <h3>{pick(doc.title, en)}</h3>
      <p>{pick(doc.issuer, en)}</p>
      <div className="ct-document-lines">
        <i />
        <i />
      </div>
      <div className="ct-document-meta">
        <span>{en ? "Last demo check" : "শেষ ডেমো যাচাই"}</span>
        <strong>
          {doc.status === "missing"
            ? "—"
            : new Intl.DateTimeFormat(en ? "en-GB" : "bn-BD", {
                day: "numeric",
                month: "short",
                timeZone: "Asia/Dhaka",
              }).format(doc.checked)}
          {doc.status !== "missing" && (en ? " · Dhaka" : " · ঢাকা")}
        </strong>
      </div>
      <footer>
        <span>
          {doc.added
            ? en
              ? "Demo OCR sample"
              : "ডেমো OCR নমুনা"
            : en
              ? "Fictional document"
              : "কাল্পনিক নথি"}
        </span>
        <ArrowUpRight size={15} />
      </footer>
    </button>
  );
}
export function CitizenDialog({
  open,
  onClose,
  label,
  children,
  drawer = false,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
  drawer?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null),
    close = useRef(onClose);
  close.current = onClose;
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!open) return;
    const original = document.body.style.overflow,
      previous = document.activeElement as HTMLElement;
    document.body.style.overflow = "hidden";
    const timer = setTimeout(() => {
      const first = ref.current?.querySelector<HTMLElement>(
        'button,input,select,textarea,[tabindex="0"]',
      );
      first?.focus();
    }, 100);
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close.current();
      }
      if (e.key === "Tab") {
        const list = Array.from(
          ref.current?.querySelectorAll<HTMLElement>(
            'button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex="0"]',
          ) || [],
        ).filter((el) => el.getClientRects().length > 0);
        const first = list[0],
          last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener("keydown", handler);
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = original;
      window.removeEventListener("keydown", handler);
      previous?.focus();
    };
  }, [open]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className={`ct-dialog-backdrop ${drawer ? "is-drawer" : ""}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className={drawer ? "ct-drawer" : "ct-dialog"}
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            initial={
              reduce ? false : drawer ? { x: 30 } : { y: 20, scale: 0.98 }
            }
            animate={{ x: 0, y: 0, scale: 1 }}
            exit={reduce ? {} : { opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <header className="ct-dialog-header">
              <span>{label}</span>
              <button onClick={onClose} aria-label="Close / বন্ধ করুন">
                <X size={19} />
              </button>
            </header>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
