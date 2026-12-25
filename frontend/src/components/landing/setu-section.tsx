"use client";

import { Section, SectionHeading } from "@/components/ui/section";
import { CheckCircleIcon, CloseIcon, SendIcon, SparkIcon } from "@/components/ui/icons";
import { useLanguage } from "@/lib/i18n/language-provider";

export function SetuSection() {
  const { t } = useLanguage();
  const chat = t.setu.chat;

  return (
    <Section id="setu" labelledBy="setu-heading">
      <SectionHeading
        eyebrow={t.setu.eyebrow}
        title={t.setu.title}
        subtitle={t.setu.subtitle}
        headingId="setu-heading"
      />

      <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:items-start lg:gap-12">
        <div className="nx-frame">
          <div className="overflow-hidden rounded-[1.35rem] bg-paper">
            <div className="flex items-center justify-between gap-3 border-b border-line bg-cream px-4 py-3">
              <p className="flex min-w-0 items-center gap-2 font-ui text-sm font-semibold text-ink">
                <span aria-hidden="true" className="text-muted">
                  #
                </span>
                <span className="truncate">{chat.channel}</span>
              </p>
              <span className="shrink-0 rounded-full bg-brand-soft px-2.5 py-1 font-ui text-[0.65rem] font-semibold uppercase tracking-wider text-brand-dark">
                {t.demo.badge}
              </span>
            </div>

            <div className="space-y-5 px-4 py-5 sm:px-5">
              <div className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-soft font-ui text-sm font-bold text-brand-dark"
                >
                  {chat.userName.slice(0, 1)}
                </span>
                <div className="min-w-0">
                  <p className="font-ui text-sm font-semibold text-ink">{chat.userName}</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink/85">{chat.userMessage}</p>
                </div>
              </div>

              <div className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand text-cream"
                >
                  <SparkIcon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="flex items-center gap-2 font-ui text-sm font-semibold text-ink">
                    {chat.aiName}
                    <span className="rounded bg-info-soft px-1.5 py-0.5 text-[0.6rem] font-bold uppercase tracking-wider text-info">
                      {chat.aiBadge}
                    </span>
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-ink/85">{chat.aiMessage}</p>
                  <p className="mt-3 rounded-card border border-line bg-cream px-3.5 py-2.5 text-sm leading-relaxed text-muted">
                    {chat.aiFollowUp}
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t border-line px-4 py-3.5 sm:px-5">
              <div
                aria-hidden="true"
                className="flex items-center gap-3 rounded-full border border-line bg-cream px-4 py-2.5"
              >
                <span className="flex-1 truncate text-sm text-muted">{chat.inputPlaceholder}</span>
                <SendIcon className="h-4 w-4 text-line-strong" />
              </div>
              <p className="mt-2 text-xs text-muted">{chat.disabledNote}</p>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="rounded-card border border-line bg-paper p-6">
              <h3 className="font-ui text-base font-semibold text-ink">{t.setu.askTitle}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{t.setu.askBody}</p>
            </div>
            <div className="rounded-card border border-line bg-paper p-6">
              <h3 className="font-ui text-base font-semibold text-ink">{t.setu.actionTitle}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{t.setu.actionBody}</p>
            </div>
          </div>

          <div className="rounded-panel border border-line bg-paper p-6 sm:p-7">
            <h3 className="text-lg text-ink">{t.setu.capabilitiesTitle}</h3>
            <ul className="mt-4 space-y-2.5">
              {t.setu.capabilities.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-muted">
                  <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-panel border border-danger/20 bg-danger-soft/50 p-6 sm:p-7">
            <h3 className="text-lg text-ink">{t.setu.limitsTitle}</h3>
            <ul className="mt-4 space-y-2.5">
              {t.setu.limits.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-ink/80">
                  <CloseIcon className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Section>
  );
}
