import { WandSparkles, Check, Clock } from "lucide-react";
type Props = { t: (bn: string, en: string) => string };
export function Advisor({ t }: Props) {
  return (
    <section className="ns-panel ns-advisor">
      <div className="ns-panel-heading">
        <div>
          <span className="ns-section-icon">
            <WandSparkles size={17} />
          </span>
          <h2>{t("সংশোধনের সহজ পথ", "A simpler correction route")}</h2>
          <p>
            {t(
              "তিনটি বিকল্প। সিদ্ধান্ত আপনার।",
              "Three options. The decision is yours.",
            )}
          </p>
        </div>
        <span className="ns-tag">{t("নমুনা", "SAMPLE")}</span>
      </div>
      <div className="ns-options">
        {[
          t("SSC সনদ সংশোধন", "Correct SSC certificate"),
          t("NID তথ্য সংশোধন", "Correct NID details"),
          t("একাধিক নথি সংশোধন", "Correct multiple documents"),
        ].map((text, i) => (
          <div key={text} className={`ns-option ${i === 0 ? "best" : ""}`}>
            <div>
              <span className="ns-option-radio">
                {i === 0 && <Check size={11} />}
              </span>
              <strong>{text}</strong>
              {i === 0 && <b>{t("সেরা পছন্দ", "Best choice")}</b>}
            </div>
            <p>
              <span>
                {["৳ ৫০০", "৳ ১,২০০", "৳ ২,০০০"][i]}{" "}
                <small>{t("নমুনা খরচ", "Sample cost")}</small>
              </span>
              <span>
                {
                  [
                    t("৭–১৫ দিন", "7–15 days"),
                    t("১৫–৩০ দিন", "15–30 days"),
                    t("৩০–৪৫ দিন", "30–45 days"),
                  ][i]
                }
                <small>{t("নমুনা সময়", "Sample time")}</small>
              </span>
            </p>
          </div>
        ))}
      </div>
      <p className="ns-fine-print">
        {t(
          "এগুলো অনুমানভিত্তিক নমুনা, সরকারি ফি নয়। প্রমাণ ও বর্তমান নিয়ম অনুযায়ী মানুষের যাচাই জরুরি।",
          "Illustrations, not official fees. Human review of evidence and current rules is required.",
        )}
      </p>
    </section>
  );
}
export function Timeline({ t }: Props) {
  return (
    <section className="ns-panel ns-timeline">
      <div className="ns-panel-heading">
        <div>
          <h2>{t("আপনার আবেদনের যাত্রা", "Your application journey")}</h2>
          <p>
            NS-2026-0042 · {t("SSC সংশোধন · নমুনা", "SSC correction · Sample")}
          </p>
        </div>
        <span className="ns-status state-1">
          {t("যাচাই চলছে", "Under review")}
        </span>
      </div>
      <div className="ns-timeline-list">
        {[
          t("খসড়া প্রস্তুত", "Draft prepared"),
          t("আবেদন জমা (নমুনা)", "Submitted (sample)"),
          t("কর্মকর্তার যাচাই", "Officer review"),
          t("চূড়ান্ত সিদ্ধান্ত", "Final decision"),
        ].map((item, i) => (
          <div
            key={item}
            className={i < 2 ? "complete" : i === 2 ? "current" : ""}
          >
            <span>
              {i < 2 ? (
                <Check size={13} />
              ) : i === 2 ? (
                <Clock size={13} />
              ) : (
                <span />
              )}
            </span>
            <div>
              <strong>{item}</strong>
              <small>
                {i < 2
                  ? t("সম্পন্ন · নমুনা", "Complete · Sample")
                  : i === 2
                    ? t("প্রক্রিয়াধীন · নমুনা", "In progress · Sample")
                    : t("অপেক্ষমাণ", "Pending")}
              </small>
            </div>
          </div>
        ))}
      </div>
      <p className="ns-fine-print">
        {t(
          "কোনো বাস্তব আবেদন জমা দেওয়া হয়নি।",
          "No real application has been submitted.",
        )}
      </p>
    </section>
  );
}
