import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Hind_Siliguri, Manrope } from "next/font/google";

import { LayoutChrome } from "@/components/layout/layout-chrome";
import { dictionary, DEFAULT_LOCALE } from "@/lib/i18n/dictionary";
import { LanguageProvider } from "@/lib/i18n/language-provider";
import { PortalProvider } from "@/lib/portal-context";

import "./globals.css";

const bangla = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-bangla",
  display: "swap",
});

const latin = Manrope({
  subsets: ["latin"],
  variable: "--font-latin",
  display: "swap",
});

const defaults = dictionary[DEFAULT_LOCALE];

export const metadata: Metadata = {
  title: defaults.meta.title,
  description: defaults.meta.description,
  applicationName: defaults.brand.latin,
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang={defaults.htmlLang}
      className={`${bangla.variable} ${latin.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <LanguageProvider>
          <PortalProvider>
            <LayoutChrome>{children}</LayoutChrome>
          </PortalProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
