"use client";

import Link from "next/link";

import { Section, SectionHeading } from "@/components/ui/section";
import { useLanguage } from "@/lib/i18n/language-provider";

export function HelpSection() {
  const { t } = useLanguage();

  const shortcuts = [
    { href: "/register", label: t.nav.register },
    { href: "/login", label: t.nav.login },
    { href: "/#faq", label: t.nav.faq },
    { href: "/#privacy", label: t.nav.privacy },
  ];

  return (
    <Section id="help" labelledBy="help-heading">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-16">
        <div>
          <SectionHeading eyebrow={t.help.eyebrow} title={t.help.title} headingId="help-heading" />
          <ul className="mt-7 flex flex-wrap gap-2.5">
            {shortcuts.map((shortcut) => (
              <li key={shortcut.href}>
                <Link
                  href={shortcut.href}
                  className="inline-flex rounded-full border border-line-strong bg-paper px-4 py-2 font-ui text-sm font-medium text-ink transition-colors hover:border-brand hover:text-brand"
                >
                  {shortcut.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <ul className="divide-y divide-line overflow-hidden rounded-panel border border-line bg-paper">
            {t.help.items.map((item) => (
              <li key={item.title} className="px-6 py-5">
                <h3 className="text-base text-ink">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{item.body}</p>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm leading-relaxed text-muted">{t.help.note}</p>
        </div>
      </div>
    </Section>
  );
}
