"use client";

import Link from "next/link";

import { Section, SectionHeading } from "@/components/ui/section";
import { ArrowRightIcon, DocumentIcon } from "@/components/ui/icons";
import { useLanguage } from "@/lib/i18n/language-provider";

export function DocumentsSection() {
  const { t } = useLanguage();

  return (
    <Section id="services" labelledBy="services-heading">
      <SectionHeading
        eyebrow={t.documents.eyebrow}
        title={t.documents.title}
        subtitle={t.documents.subtitle}
        headingId="services-heading"
      />

      <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {t.documents.items.map((item) => (
          <li key={item.id}>
            <Link
              href={`/services/${item.id}`}
              className="group flex h-full flex-col rounded-card border border-line bg-paper p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/45 hover:shadow-lg hover:shadow-brand/5"
            >
              <div className="flex items-start justify-between gap-3">
                <DocumentIcon className="h-6 w-6 text-brand" />
                <span
                  className={`rounded-full px-2.5 py-1 font-ui text-[0.65rem] font-semibold ${
                    item.optional
                      ? "bg-line/70 text-muted"
                      : "bg-brand-soft text-brand-dark"
                  }`}
                >
                  {item.optional ? t.documents.optional : t.documents.required}
                </span>
              </div>

              <h3 className="mt-4 text-lg text-ink">{item.name}</h3>
              <p className="mt-0.5 font-ui text-xs font-medium uppercase tracking-wider text-muted">
                {item.latin}
              </p>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{item.purpose}</p>

              <span className="mt-5 inline-flex items-center gap-1.5 font-ui text-sm font-semibold text-brand">
                {t.documents.detailsLabel}
                <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <p className="mt-8 rounded-card border border-line bg-paper px-5 py-4 text-sm leading-relaxed text-muted">
        {t.documents.scopeNote}
      </p>
    </Section>
  );
}
