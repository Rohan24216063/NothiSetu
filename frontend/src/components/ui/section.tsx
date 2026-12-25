import type { ReactNode } from "react";

type SectionProps = {
  id?: string;
  children: ReactNode;
  className?: string;
  tone?: "cream" | "paper" | "mint";
  labelledBy?: string;
};

const tones = {
  cream: "bg-cream",
  paper: "bg-paper",
  mint: "bg-brand-soft/45",
} as const;

export function Section({
  id,
  children,
  className = "",
  tone = "cream",
  labelledBy,
}: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={`${tones[tone]} border-t border-line py-20 sm:py-24 lg:py-28 ${className}`.trim()}
    >
      <div className="nx-container">{children}</div>
    </section>
  );
}

type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  headingId?: string;
  align?: "left" | "center";
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  headingId,
  align = "left",
  className = "",
}: SectionHeadingProps) {
  const alignment =
    align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl text-left";

  return (
    <div className={`${alignment} ${className}`.trim()}>
      {eyebrow ? (
        <p className="font-ui text-xs font-semibold uppercase tracking-[0.18em] text-brand">
          {eyebrow}
        </p>
      ) : null}
      <h2
        id={headingId}
        className="mt-3 text-3xl leading-[1.18] text-ink sm:text-4xl lg:text-[2.75rem]"
      >
        {title}
      </h2>
      {subtitle ? (
        <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">{subtitle}</p>
      ) : null}
    </div>
  );
}
