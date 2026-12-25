"use client";

import { PlaceholderPage } from "@/components/layout/placeholder-page";
import { useLanguage } from "@/lib/i18n/language-provider";

export default function NotFound() {
  const { t } = useLanguage();

  return (
    <PlaceholderPage
      badge={t.notFound.badge}
      heading={t.notFound.title}
      body={t.notFound.body}
    />
  );
}
