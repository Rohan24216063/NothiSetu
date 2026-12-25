"use client";

import Link from "next/link";

import { BrandMark } from "@/components/ui/brand-mark";
import { useLanguage } from "@/lib/i18n/language-provider";

export function PublicFooter() {
  const { t } = useLanguage();

  const columns = [
    {
      title: t.footer.exploreTitle,
      links: [
        { href: "/#about", label: t.nav.about },
        { href: "/#services", label: t.nav.services },
        { href: "/#how-it-works", label: t.nav.howItWorks },
        { href: "/#setu", label: t.nav.setu },
      ],
    },
    {
      title: t.footer.accessTitle,
      links: [
        { href: "/register", label: t.nav.register },
        { href: "/login", label: t.nav.login },
        { href: "/officer/login", label: t.nav.officerLogin },
      ],
    },
    {
      title: t.footer.legalTitle,
      links: [
        { href: "/#privacy", label: t.nav.privacy },
        { href: "/#faq", label: t.nav.faq },
        { href: "/#help", label: t.nav.help },
      ],
    },
  ];

  return (
    <footer className="border-t border-line bg-paper">
      <div className="nx-container py-14 sm:py-16">
        <div className="grid gap-10 md:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]">
          <div>
            <BrandMark label={t.brand.homeLabel} wordmark={t.brand.name} />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">{t.footer.tagline}</p>
            <p className="mt-4 font-ui text-xs font-semibold uppercase tracking-[0.16em] text-brand">
              {t.brand.tagline}
            </p>
          </div>

          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className="font-ui text-xs font-semibold uppercase tracking-[0.16em] text-ink">
                {column.title}
              </h2>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={`${column.title}-${link.href}`}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted transition-colors hover:text-brand"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <p className="mt-12 rounded-card border border-line bg-cream px-5 py-4 text-sm leading-relaxed text-muted">
          <span className="font-ui font-semibold text-ink">{t.demo.badge}: </span>
          {t.demo.notice}
        </p>

        <p className="mt-6 text-sm text-muted">{t.footer.copyright}</p>
      </div>
    </footer>
  );
}
