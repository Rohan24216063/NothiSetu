"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { BrandMark } from "@/components/ui/brand-mark";
import { buttonClasses } from "@/components/ui/button";
import { ArrowRightIcon, CloseIcon, GlobeIcon, MenuIcon } from "@/components/ui/icons";
import { useLanguage } from "@/lib/i18n/language-provider";

export function PublicHeader() {
  const { t, other, toggleLocale } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const toggleButtonRef = useRef<HTMLButtonElement>(null);

  const links = [
    { href: "/#about", label: t.nav.about },
    { href: "/#services", label: t.nav.services },
    { href: "/#how-it-works", label: t.nav.howItWorks },
    { href: "/#setu", label: t.nav.setu },
    { href: "/#faq", label: t.nav.faq },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        toggleButtonRef.current?.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-200 ${
        scrolled ? "border-line bg-cream/90 backdrop-blur-md" : "border-transparent bg-cream"
      }`}
    >
      <div className="nx-container flex h-[4.5rem] items-center justify-between gap-4">
        <BrandMark label={t.brand.homeLabel} wordmark={t.brand.name} />

        <nav aria-label={t.a11y.primaryNav} className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full px-3.5 py-2 text-sm font-medium text-muted transition-colors hover:bg-brand-soft hover:text-brand"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label={t.a11y.languageSwitch}
            title={t.a11y.languageTo}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 font-ui text-sm font-semibold text-muted transition-colors hover:bg-brand-soft hover:text-brand"
          >
            <GlobeIcon className="h-4 w-4" />
            <span aria-hidden="true">{other === "en" ? "EN" : "বাং"}</span>
          </button>

          {/* Hidden through the wrapper: the buttons carry their own display utility. */}
          <div className="hidden items-center gap-2 sm:flex">
            <Link href="/login" className={buttonClasses("secondary", "md")}>
              {t.nav.login}
            </Link>

            <Link href="/register" className={buttonClasses("primary", "md")}>
              {t.nav.register}
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>

          <button
            ref={toggleButtonRef}
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label={t.a11y.openMenu}
            aria-expanded={menuOpen}
            aria-controls="public-mobile-menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line-strong text-ink transition-colors hover:border-brand hover:text-brand lg:hidden"
          >
            <MenuIcon className="h-5 w-5" />
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 h-full w-full cursor-default bg-ink/35 backdrop-blur-sm"
          />
          <div
            id="public-mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label={t.a11y.primaryNav}
            className="absolute inset-x-0 top-0 max-h-dvh overflow-y-auto rounded-b-panel border-b border-line bg-cream px-5 pb-8 pt-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <BrandMark label={t.brand.homeLabel} wordmark={t.brand.name} />
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label={t.a11y.closeMenu}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line-strong text-ink transition-colors hover:border-brand hover:text-brand"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>

            <nav aria-label={t.a11y.primaryNav} className="mt-6 flex flex-col">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="border-b border-line py-3.5 text-lg font-medium text-ink transition-colors hover:text-brand"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/#privacy"
                onClick={() => setMenuOpen(false)}
                className="border-b border-line py-3.5 text-lg font-medium text-ink transition-colors hover:text-brand"
              >
                {t.nav.privacy}
              </Link>
              <Link
                href="/#help"
                onClick={() => setMenuOpen(false)}
                className="border-b border-line py-3.5 text-lg font-medium text-ink transition-colors hover:text-brand"
              >
                {t.nav.help}
              </Link>
            </nav>

            <div className="mt-6 grid gap-3">
              <Link
                href="/register"
                onClick={() => setMenuOpen(false)}
                className={buttonClasses("primary", "lg")}
              >
                {t.nav.register}
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className={buttonClasses("secondary", "lg")}
              >
                {t.nav.login}
              </Link>
            </div>

            <p className="mt-6 rounded-card bg-brand-soft/60 px-4 py-3 text-sm leading-relaxed text-brand-dark">
              {t.demo.notice}
            </p>
          </div>
        </div>
      ) : null}
    </header>
  );
}
