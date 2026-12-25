"use client";

import { useState } from "react";

import { Section, SectionHeading } from "@/components/ui/section";
import { ChevronDownIcon } from "@/components/ui/icons";
import { useLanguage } from "@/lib/i18n/language-provider";

export function FaqSection() {
  const { t } = useLanguage();
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <Section id="faq" tone="paper" labelledBy="faq-heading">
      <SectionHeading
        eyebrow={t.faq.eyebrow}
        title={t.faq.title}
        subtitle={t.faq.subtitle}
        headingId="faq-heading"
        align="center"
      />

      <ul className="mx-auto mt-12 max-w-3xl space-y-3">
        {t.faq.items.map((item, index) => {
          const open = openIndex === index;
          const panelId = `faq-panel-${index}`;
          const buttonId = `faq-button-${index}`;

          return (
            <li
              key={item.question}
              className={`overflow-hidden rounded-card border bg-cream transition-colors ${
                open ? "border-brand/35" : "border-line"
              }`}
            >
              <h3>
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={open}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex(open ? -1 : index)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-base font-semibold text-ink transition-colors hover:text-brand sm:px-6"
                >
                  {item.question}
                  <ChevronDownIcon
                    className={`h-5 w-5 shrink-0 text-muted transition-transform duration-200 ${
                      open ? "rotate-180" : ""
                    }`}
                  />
                </button>
              </h3>
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                hidden={!open}
                className="px-5 pb-5 text-sm leading-relaxed text-muted sm:px-6"
              >
                {item.answer}
              </div>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
