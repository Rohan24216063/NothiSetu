"use client";

import { Section, SectionHeading } from "@/components/ui/section";
import { useLanguage } from "@/lib/i18n/language-provider";

export function AboutSection() {
  const { t } = useLanguage();

  return (
    <Section id="about" tone="paper" labelledBy="about-heading">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start lg:gap-16">
        <div>
          <SectionHeading
            eyebrow={t.about.eyebrow}
            title={t.about.title}
            headingId="about-heading"
          />
          <p className="mt-6 text-base leading-relaxed text-muted">{t.about.body}</p>
        </div>

        <div className="overflow-hidden rounded-panel border border-line">
          <div className="grid grid-cols-2 gap-3 border-b border-line bg-cream px-5 py-3 font-ui text-[0.7rem] font-semibold uppercase tracking-wider text-muted">
            <span>{t.about.problemsTitle}</span>
            <span>{t.about.impactsTitle}</span>
          </div>
          <ul className="divide-y divide-line bg-paper">
            {t.about.problems.map((row) => (
              <li key={row.problem} className="grid grid-cols-2 gap-3 px-5 py-4">
                <span className="text-sm font-medium text-ink">{row.problem}</span>
                <span className="text-sm leading-relaxed text-muted">{row.impact}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
