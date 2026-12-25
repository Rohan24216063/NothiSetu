"use client";

import { Section, SectionHeading } from "@/components/ui/section";
import { GavelIcon, HistoryIcon } from "@/components/ui/icons";
import { useLanguage } from "@/lib/i18n/language-provider";

const decisionTones = [
  "border-brand/30 bg-brand-soft/60",
  "border-danger/25 bg-danger-soft/60",
  "border-warn/25 bg-warn-soft/60",
  "border-violet/25 bg-violet-soft/60",
];

export function WorkflowSection() {
  const { t } = useLanguage();

  return (
    <Section id="workflow" tone="paper" labelledBy="workflow-heading">
      <SectionHeading
        eyebrow={t.workflow.eyebrow}
        title={t.workflow.title}
        subtitle={t.workflow.subtitle}
        headingId="workflow-heading"
      />

      <div className="mt-12 rounded-panel border border-line bg-cream p-6 sm:p-8">
        <h3 className="flex items-center gap-2.5 font-ui text-sm font-semibold uppercase tracking-[0.16em] text-muted">
          <HistoryIcon className="h-4 w-4 text-brand" />
          {t.workflow.lifecycleTitle}
        </h3>

        <ol className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-3">
          {t.workflow.lifecycle.map((stage, index) => (
            <li key={stage} className="flex items-center gap-2">
              <span className="rounded-full border border-line-strong bg-paper px-3.5 py-1.5 font-ui text-sm font-medium text-ink">
                {stage}
              </span>
              {index < t.workflow.lifecycle.length - 1 ? (
                <span aria-hidden="true" className="text-line-strong">
                  →
                </span>
              ) : null}
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-6">
        <h3 className="flex items-center gap-2.5 text-xl text-ink">
          <GavelIcon className="h-5 w-5 text-brand" />
          {t.workflow.decisionsTitle}
        </h3>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {t.workflow.decisions.map((decision, index) => (
            <li
              key={decision.label}
              className={`rounded-card border p-5 ${decisionTones[index] ?? decisionTones[0]}`}
            >
              <p className="font-ui text-sm font-bold uppercase tracking-wider text-ink">
                {decision.label}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink/75">{decision.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
