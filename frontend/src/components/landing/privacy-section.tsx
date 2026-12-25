"use client";

import { Section, SectionHeading } from "@/components/ui/section";
import { HistoryIcon, KeyIcon, LayersIcon, ShieldIcon } from "@/components/ui/icons";
import { useLanguage } from "@/lib/i18n/language-provider";

const privacyIcons = [KeyIcon, ShieldIcon, HistoryIcon, LayersIcon];

export function PrivacySection() {
  const { t } = useLanguage();

  return (
    <Section id="privacy" tone="mint" labelledBy="privacy-heading">
      <SectionHeading
        eyebrow={t.privacy.eyebrow}
        title={t.privacy.title}
        subtitle={t.privacy.subtitle}
        headingId="privacy-heading"
        align="center"
      />

      <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {t.privacy.items.map((item, index) => {
          const PrivacyIcon = privacyIcons[index] ?? ShieldIcon;
          return (
            <li key={item.title} className="rounded-card border border-line bg-paper p-6">
              <PrivacyIcon className="h-6 w-6 text-brand" />
              <h3 className="mt-4 text-base text-ink">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
            </li>
          );
        })}
      </ul>

      <p className="mx-auto mt-8 max-w-3xl rounded-card border border-line bg-paper px-5 py-4 text-center text-sm leading-relaxed text-muted">
        {t.privacy.note}
      </p>
    </Section>
  );
}
