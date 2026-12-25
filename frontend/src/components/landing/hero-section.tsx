"use client";

import Link from "next/link";

import { VerificationPreview } from "@/components/landing/verification-preview";
import { buttonClasses } from "@/components/ui/button";
import { ArrowRightIcon, CheckCircleIcon, FolderIcon, ScanIcon } from "@/components/ui/icons";
import { useLanguage } from "@/lib/i18n/language-provider";

const pillarIcons = [FolderIcon, ScanIcon, CheckCircleIcon];

export function HeroSection() {
  const { t } = useLanguage();

  return (
    <section className="relative overflow-hidden border-b border-line bg-cream">
      <div aria-hidden="true" className="nx-grid-bg pointer-events-none absolute inset-0 opacity-60" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-[28rem] w-[46rem] -translate-x-1/2 rounded-full bg-brand-soft/70 blur-3xl"
      />

      <div className="nx-container relative pb-20 pt-14 sm:pt-20 lg:pb-28">
        <div className="mx-auto max-w-3xl text-center">
          <p className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-line-strong bg-paper px-4 py-1.5 font-ui text-xs font-semibold text-muted">
            <span className="inline-flex items-center gap-1.5 text-brand">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand" />
              {t.demo.badge}
            </span>
            <span aria-hidden="true" className="text-line-strong">
              /
            </span>
            <span>{t.demo.inline}</span>
          </p>

          <p className="mt-6 font-ui text-sm font-semibold uppercase tracking-[0.18em] text-brand">
            {t.hero.eyebrow}
          </p>

          <h1 className="mt-4 text-[2.1rem] leading-[1.15] text-ink sm:text-5xl lg:text-[3.6rem] lg:leading-[1.08]">
            {t.hero.title}
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            {t.hero.subtitle}
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/register" className={`${buttonClasses("primary", "lg")} w-full sm:w-auto`}>
              {t.hero.primaryCta}
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
            <Link href="/login" className={`${buttonClasses("secondary", "lg")} w-full sm:w-auto`}>
              {t.hero.secondaryCta}
            </Link>
          </div>

          <p className="mt-4 text-sm text-muted">{t.hero.note}</p>
        </div>

        <div className="mx-auto mt-14 max-w-3xl">
          <VerificationPreview />
        </div>

        <dl className="mx-auto mt-12 grid max-w-2xl grid-cols-3 gap-4 border-t border-line pt-8 text-center">
          {t.hero.stats.map((stat) => (
            <div key={stat.label}>
              <dt className="sr-only">{stat.label}</dt>
              <dd>
                <span className="block font-ui text-2xl font-bold text-ink sm:text-3xl">
                  {stat.value}
                </span>
                <span className="mt-1 block text-xs leading-snug text-muted sm:text-sm">
                  {stat.label}
                </span>
              </dd>
            </div>
          ))}
        </dl>

        <ul className="mt-14 grid gap-5 sm:grid-cols-3">
          {t.pillars.items.map((pillar, index) => {
            const PillarIcon = pillarIcons[index] ?? FolderIcon;
            return (
              <li
                key={pillar.title}
                className="rounded-card border border-line bg-paper p-6 transition-colors hover:border-brand/40"
              >
                <PillarIcon className="h-6 w-6 text-brand" />
                <h2 className="mt-4 text-lg text-ink">{pillar.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">{pillar.body}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
