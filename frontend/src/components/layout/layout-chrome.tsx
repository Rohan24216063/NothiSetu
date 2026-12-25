"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { PublicFooter } from "@/components/layout/public-footer";
import { PublicHeader } from "@/components/layout/public-header";
import { SkipLink } from "@/components/layout/skip-link";

export function LayoutChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isPortal =
    pathname.startsWith("/dashboard") ||
    (pathname.startsWith("/officer") && pathname !== "/officer/login") ||
    (pathname.startsWith("/admin") && pathname !== "/admin/login");

  if (isPortal) {
    return (
      <>
        <SkipLink />
        <div id="main" className="flex-1">
          {children}
        </div>
      </>
    );
  }

  return (
    <>
      <SkipLink />
      <PublicHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <PublicFooter />
    </>
  );
}
