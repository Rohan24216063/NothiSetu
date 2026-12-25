"use client";

import Link from "next/link";

import { buttonClasses } from "@/components/ui/button";
import { ArrowRightIcon } from "@/components/ui/icons";
import { useLanguage } from "@/lib/i18n/language-provider";

type PlaceholderPageProps = {
  /** Route title shown above the generic message, already localised. */
  heading?: string;
  badge?: string;
  body?: string;
};

/**
 * Routes that the landing page links to but that arrive in a later phase.
 * Keeping them real avoids dead links while making the status unmistakable.
 */
export function PlaceholderPage({ heading, badge, body }: PlaceholderPageProps) {
  const { t } = useLanguage();

  return (
    <div className="nx-container flex min-h-[70vh] flex-col items-center justify-center py-24 text-center">
      <span className="rounded-full border border-line-strong bg-paper px-4 py-1.5 font-ui text-xs font-semibold uppercase tracking-[0.16em] text-brand">
        {badge ?? t.placeholder.badge}
      </span>

      <h1 className="mt-6 max-w-2xl text-3xl leading-tight text-ink sm:text-4xl">
        {heading ?? t.placeholder.title}
      </h1>

      <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
        {body ?? t.placeholder.body}
      </p>

      <Link href="/" className={`${buttonClasses("primary", "lg")} mt-8`}>
        {t.placeholder.back}
        <ArrowRightIcon className="h-4 w-4" />
      </Link>

      <p className="mt-10 max-w-2xl text-sm leading-relaxed text-muted">{t.demo.notice}</p>
    </div>
  );
}
