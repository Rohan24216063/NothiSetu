"use client";

import { StatusChip } from "@/components/ui/status-chip";
import { AlertIcon, DocumentIcon } from "@/components/ui/icons";
import { useLanguage } from "@/lib/i18n/language-provider";

export function VerificationPreview() {
  const { t } = useLanguage();

  return (
    <figure
      className="nx-frame"
      aria-label={t.a11y.exampleRegion}
    >
      <div className="overflow-hidden rounded-[1.35rem] bg-paper">
        <div className="flex items-center justify-between gap-3 border-b border-line bg-cream px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2.5">
            <DocumentIcon className="h-5 w-5 text-brand" />
            <div className="min-w-0">
              <p className="truncate font-ui text-sm font-semibold text-ink">{t.report.title}</p>
              <p className="truncate text-xs text-muted">{t.report.subject}</p>
            </div>
          </div>
          <span className="shrink-0 rounded-full bg-brand-soft px-2.5 py-1 font-ui text-[0.65rem] font-semibold uppercase tracking-wider text-brand-dark">
            {t.demo.badge}
          </span>
        </div>

        <div className="px-4 py-4 sm:px-5">
          <div className="hidden grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_auto] gap-3 pb-2 font-ui text-[0.7rem] font-semibold uppercase tracking-wider text-muted sm:grid">
            <span>{t.report.columnDocument}</span>
            <span>{t.report.columnValue}</span>
            <span className="text-right">Status</span>
          </div>

          <ul className="divide-y divide-line">
            {t.report.rows.map((row) => (
              <li
                key={row.document}
                className="flex flex-col gap-2 py-3 sm:grid sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_auto] sm:items-center sm:gap-3"
              >
                <span className="text-sm text-muted">{row.document}</span>
                <span className="text-[0.95rem] font-medium text-ink">{row.value}</span>
                <span className="sm:justify-self-end">
                  <StatusChip
                    status={row.status}
                    label={t.mismatch[row.status].label}
                  />
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 rounded-card border border-info/25 bg-info-soft px-4 py-3.5">
            <p className="flex items-center gap-2 font-ui text-sm font-semibold text-info">
              <AlertIcon className="h-4 w-4 shrink-0" />
              {t.report.verdictTitle}
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-ink/80">{t.report.verdictBody}</p>
          </div>

          <figcaption className="mt-3 text-xs leading-relaxed text-muted">
            {t.report.disclaimer}
          </figcaption>
        </div>
      </div>
    </figure>
  );
}
