"use client";

import { Section, SectionHeading } from "@/components/ui/section";
import {
  AlertIcon,
  GavelIcon,
  LayersIcon,
  LinkIcon,
  ScaleIcon,
  SparkIcon,
  UsersIcon,
} from "@/components/ui/icons";
import { statusDotClass } from "@/components/ui/status-chip";
import { MISMATCH_KEYS } from "@/lib/i18n/dictionary";
import { useLanguage } from "@/lib/i18n/language-provider";

const stepIcons = [LinkIcon, UsersIcon, ScaleIcon, AlertIcon, SparkIcon, GavelIcon];

export function HowItWorksSection() {
  const { t } = useLanguage();

  return (
    <Section id="how-it-works" tone="paper" labelledBy="how-it-works-heading">
      <SectionHeading
        eyebrow={t.flow.eyebrow}
        title={t.flow.title}
        subtitle={t.flow.subtitle}
        headingId="how-it-works-heading"
      />

      <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {t.flow.steps.map((step, index) => {
          const StepIcon = stepIcons[index] ?? LayersIcon;
          return (
            <li
              key={step.title}
              className="relative rounded-card border border-line bg-cream p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <StepIcon className="h-6 w-6 text-brand" />
                <span className="font-ui text-sm font-bold text-line-strong">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <h3 className="mt-4 text-lg text-ink">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
            </li>
          );
        })}
      </ol>

      <div className="mt-14 grid gap-6 lg:grid-cols-2">
        <div className="rounded-panel border border-line bg-cream p-6 sm:p-8">
          <h3 className="flex items-center gap-2.5 text-xl text-ink">
            <UsersIcon className="h-5 w-5 text-brand" />
            {t.flow.familyTitle}
          </h3>
          <ul className="mt-5 divide-y divide-line">
            {t.flow.familyRows.map((row) => (
              <li key={row.relation} className="flex flex-col gap-1 py-3 sm:flex-row sm:gap-4">
                <span className="w-32 shrink-0 text-sm font-semibold text-ink">{row.relation}</span>
                <span className="text-sm leading-relaxed text-muted">{row.basis}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 rounded-card bg-brand-soft/60 px-4 py-3 text-sm leading-relaxed text-brand-dark">
            {t.flow.familyNote}
          </p>
        </div>

        <div className="rounded-panel border border-line bg-cream p-6 sm:p-8">
          <h3 className="flex items-center gap-2.5 text-xl text-ink">
            <LayersIcon className="h-5 w-5 text-brand" />
            {t.flow.legendTitle}
          </h3>
          <ul className="mt-5 space-y-3">
            {MISMATCH_KEYS.map((key) => (
              <li
                key={key}
                className="flex items-start gap-3 rounded-card border border-line bg-paper px-4 py-3"
              >
                <span
                  aria-hidden="true"
                  className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${statusDotClass(key)}`}
                />
                <span className="min-w-0">
                  <span className="block font-ui text-sm font-semibold text-ink">
                    {t.mismatch[key].label}
                  </span>
                  <span className="block text-sm leading-relaxed text-muted">
                    {t.mismatch[key].meaning}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
