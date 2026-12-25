import type { MismatchKey } from "@/lib/i18n/dictionary";

/**
 * Status is always carried by the label text as well as the colour, so the
 * meaning survives for anyone who cannot distinguish the palette.
 */
const styles: Record<MismatchKey, string> = {
  consistent: "bg-brand-soft text-brand-dark ring-brand/20",
  spellingVariation: "bg-warn-soft text-warn ring-warn/25",
  criticalMismatch: "bg-danger-soft text-danger ring-danger/25",
  missingInformation: "bg-line/70 text-muted ring-line-strong",
  unresolvedRelationship: "bg-violet-soft text-violet ring-violet/25",
  reviewRequired: "bg-info-soft text-info ring-info/25",
};

type StatusChipProps = {
  status: MismatchKey;
  label: string;
  className?: string;
};

export function StatusChip({ status, label, className = "" }: StatusChipProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 font-ui text-[0.7rem] font-semibold ring-1 ring-inset ${styles[status]} ${className}`.trim()}
    >
      {label}
    </span>
  );
}

export function statusDotClass(status: MismatchKey) {
  const dots: Record<MismatchKey, string> = {
    consistent: "bg-brand",
    spellingVariation: "bg-warn",
    criticalMismatch: "bg-danger",
    missingInformation: "bg-line-strong",
    unresolvedRelationship: "bg-violet",
    reviewRequired: "bg-info",
  };
  return dots[status];
}
