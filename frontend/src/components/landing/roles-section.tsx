"use client";

import Link from "next/link";

import { Section, SectionHeading } from "@/components/ui/section";
import { buttonClasses } from "@/components/ui/button";
import { ArrowRightIcon, BadgeIcon, CheckCircleIcon, UsersIcon } from "@/components/ui/icons";
import { useLanguage } from "@/lib/i18n/language-provider";

export function RolesSection() {
  const { t } = useLanguage();

  const roles = [
    { ...t.roles.citizen, href: "/login", Icon: UsersIcon },
    { ...t.roles.officer, href: "/officer/login", Icon: BadgeIcon },
  ];

  return (
    <Section id="roles" labelledBy="roles-heading">
      <SectionHeading
        eyebrow={t.roles.eyebrow}
        title={t.roles.title}
        subtitle={t.roles.subtitle}
        headingId="roles-heading"
      />

      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        {roles.map(({ Icon, ...role }) => (
          <div
            key={role.title}
            className="flex flex-col rounded-panel border border-line bg-paper p-7 sm:p-8"
          >
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <Icon className="h-5 w-5" />
            </span>

            <h3 className="mt-5 text-2xl text-ink">{role.title}</h3>
            <p className="mt-2 text-base leading-relaxed text-muted">{role.body}</p>

            <ul className="mt-6 flex-1 space-y-2.5">
              {role.points.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-muted"
                >
                  <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  {point}
                </li>
              ))}
            </ul>

            <Link
              href={role.href}
              className={`${buttonClasses("secondary", "md")} mt-7 self-start`}
            >
              {role.cta}
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        ))}
      </div>
    </Section>
  );
}
