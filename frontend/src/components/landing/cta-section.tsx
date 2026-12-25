"use client";

import Link from "next/link";

import { buttonClasses } from "@/components/ui/button";
import { ArrowRightIcon, BridgeIcon } from "@/components/ui/icons";
import { useLanguage } from "@/lib/i18n/language-provider";

export function CtaSection() {
  const { t } = useLanguage();

  return (
    <section className="border-t border-line bg-brand">
      <div className="nx-container py-20 text-center sm:py-24">
        <BridgeIcon className="mx-auto h-10 w-10 text-cream/70" />

        <h2 className="mx-auto mt-6 max-w-2xl text-3xl leading-[1.2] text-cream sm:text-4xl lg:text-[2.75rem]">
          {t.cta.title}
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-cream/75 sm:text-lg">
          {t.cta.body}
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/register"
            className={`${buttonClasses(
              "primary",
              "lg",
              "bg-cream text-brand-dark hover:bg-paper",
            )} w-full sm:w-auto`}
          >
            {t.cta.primary}
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
          <Link
            href="/login"
            className={`${buttonClasses(
              "secondary",
              "lg",
              "border-cream/35 bg-transparent text-cream hover:border-cream hover:text-cream",
            )} w-full sm:w-auto`}
          >
            {t.cta.secondary}
          </Link>
        </div>

        <p className="mx-auto mt-10 max-w-2xl text-sm leading-relaxed text-cream/60">
          {t.demo.notice}
        </p>
      </div>
    </section>
  );
}
