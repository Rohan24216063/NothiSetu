"use client";

import { useLanguage } from "@/lib/i18n/language-provider";

export function SkipLink() {
  const { t } = useLanguage();

  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-brand focus:px-5 focus:py-3 focus:font-ui focus:text-sm focus:font-semibold focus:text-cream"
    >
      {t.a11y.skipToContent}
    </a>
  );
}
