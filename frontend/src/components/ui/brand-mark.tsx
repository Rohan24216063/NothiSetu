import Link from "next/link";

import { BridgeIcon } from "@/components/ui/icons";

type BrandMarkProps = {
  label: string;
  wordmark: string;
  href?: string;
  className?: string;
};

export function BrandMark({ label, wordmark, href = "/", className = "" }: BrandMarkProps) {
  return (
    <Link
      href={href}
      aria-label={label}
      className={`group inline-flex items-center gap-2.5 ${className}`.trim()}
    >
      <BridgeIcon className="h-7 w-7 text-brand transition-transform duration-200 group-hover:-translate-y-0.5" />
      <span className="flex items-baseline text-xl font-bold tracking-tight text-ink sm:text-[1.35rem]">
        {wordmark}
        <span aria-hidden="true" className="ml-0.5 text-brand">
          .
        </span>
      </span>
    </Link>
  );
}
