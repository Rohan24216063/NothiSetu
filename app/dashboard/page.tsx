"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Files,
  AlertTriangle,
  Clock,
  ShieldCheck,
  ArrowUpRight,
  ArrowRight,
  Sparkles,
  GitBranch,
  Plus,
} from "lucide-react";
import {
  CitizenShell,
  useCitizen,
  useDemoCollection,
} from "../../components/CitizenShell";
import { Advisor, Timeline } from "../../components/OverviewWidgets";
import { DocumentCard } from "../../components/CitizenUI";
import { seedDocuments, type CitizenDocument } from "../../lib/citizen-data";
function Count({ value, en }: { value: number; en: boolean }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const start = performance.now();
    let frame: number;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 800);
      setCount(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <>{count.toLocaleString(en ? "en-US" : "bn-BD")}</>;
}
function Overview() {
  const router = useRouter();
  const { en, t, session } = useCitizen();
  const { items: docs } = useDemoCollection<CitizenDocument>(
    "documents",
    seedDocuments,
  );
  return (
    <>
      <section className="ct-overview-hero">
        <div>
          <span className="ns-kicker">
            {t("আপনার নথি, আপনার নিয়ন্ত্রণে", "YOUR DOCUMENTS, IN YOUR HANDS")}
          </span>
          <h1>
            {t("শুভ সকাল, ", "Hello, ")}
            <span>
              {session.demo ? t("রাকিব!", "Rakib!") : t("নাগরিক!", "citizen!")}
            </span>
          </h1>
          <p>
            {t(
              "একটু নিশ্চিন্ত হোন। আপনার নথির পথটা এখন আরও সহজ।",
              "A little more clarity. A simpler path through your documents.",
            )}
          </p>
          <div>
            <Link className="ct-primary" href="/dashboard/documents">
              <Files size={16} />
              {t("আমার ডকুমেন্ট", "My documents")}
              <ArrowRight size={16} />
            </Link>
            <Link className="ct-text-link" href="/dashboard/assistant">
              {t("সেতুর সাথে কথা বলুন", "Talk to Setu")}
              <Sparkles size={16} />
            </Link>
          </div>
        </div>
        <div className="ct-hero-mascot">
          <span>
            {t("আজ কোন নথিটা গুছিয়ে নেব?", "What shall we organize today?")}
          </span>
          <img src="/mascot/wave.webp" alt="সেতু" />
        </div>
      </section>
      <div className="ct-overview-stats">
        {[
          {
            label: t("মোট নথি", "Total documents"),
            value: docs.filter((d) => d.status !== "missing").length,
            icon: Files,
            color: "blue",
            href: "/dashboard/documents",
            note: t("এক জায়গায় সব নথি", "All in one place"),
          },
          {
            label: t("অমিল পাওয়া গেছে", "Possible differences"),
            value: docs.filter((d) => d.status === "mismatch").length,
            icon: AlertTriangle,
            color: "amber",
            href: "/dashboard/documents",
            note: t("মানুষের পর্যালোচনা প্রয়োজন", "Human review needed"),
          },
          {
            label: t("চলমান আবেদন", "Sample applications"),
            value: 1,
            icon: Clock,
            color: "purple",
            href: "/dashboard/assistant",
            note: t("শুধু নমুনা অগ্রগতি", "Illustrative progress only"),
          },
          {
            label: t("নির্ভুলতা স্কোর", "Sample consistency"),
            value: 86,
            icon: ShieldCheck,
            color: "green",
            href: "/dashboard/documents",
            note: t(
              "ডেমো স্কোর, আসল যাচাই নয়",
              "Demo score, not verification",
            ),
          },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Link href={s.href} className="ct-stat-card">
              <div>
                <span className={s.color}>
                  <s.icon size={20} />
                </span>
                <ArrowUpRight size={16} />
              </div>
              <strong>
                <Count value={s.value} en={en} />
                {i === 3 ? "%" : ""}
              </strong>
              <h3>{s.label}</h3>
              <p>{s.note}</p>
            </Link>
          </motion.div>
        ))}
      </div>
      <section className="ct-mismatch-alert">
        <AlertTriangle size={25} />
        <div>
          <h3>
            {t(
              "SSC সনদে মায়ের নামে সম্ভাব্য অমিল",
              "A possible difference in mother’s name on SSC",
            )}
          </h3>
          <p>
            {t(
              "NID: মোছাঃ রহিমা বেগম · SSC: রহিমা বেগম — উপসর্গের পার্থক্য, চূড়ান্ত সিদ্ধান্ত নয়।",
              "NID: Mst. Rahima Begum · SSC: Rahima Begum — a prefix difference, not a final determination.",
            )}
          </p>
        </div>
        <Link href="/dashboard/documents">
          {t("তুলনা দেখুন", "Compare fields")}
          <ArrowRight size={15} />
        </Link>
      </section>
      <div className="ct-overview-columns">
        <div>
          <section className="ns-panel ct-overview-docs">
            <div className="ct-section-heading">
              <div>
                <h2>{t("আমার ডকুমেন্ট", "My documents")}</h2>
                <p>
                  {t(
                    "নমুনা নথিগুলোর সর্বশেষ অবস্থা",
                    "Latest status of your fictional documents",
                  )}
                </p>
              </div>
              <Link href="/dashboard/documents">
                {t("সব দেখুন", "View all")}
                <ArrowUpRight size={14} />
              </Link>
            </div>
            <div className="ct-doc-grid">
              {docs
                .filter((d) => d.status !== "missing")
                .slice(0, 3)
                .map((doc) => (
                  <DocumentCard
                    key={doc.id}
                    doc={doc}
                    en={en}
                    onClick={() =>
                      router.push(`/dashboard/documents?doc=${doc.id}`)
                    }
                  />
                ))}
            </div>
            <Link href="/dashboard/documents" className="ct-add-document">
              <Plus size={16} />
              {t("আরও নথি যোগ ও তুলনা করুন", "Add and compare more documents")}
            </Link>
          </section>
          <Advisor t={t} />
        </div>
        <aside>
          <section className="ct-setu-promo">
            <span className="ct-demo-label">AI · DEMO</span>
            <img src="/mascot/laptop.webp" alt="সেতু" />
            <h2>{t("আমি সেতু, পাশে আছি।", "I’m Setu. Here to help.")}</h2>
            <p>
              {t(
                "জিজ্ঞেস করুন, অথবা আপনার পরের পদক্ষেপের একটি খসড়া তৈরি করুন।",
                "Ask a question or prepare a draft of your next step.",
              )}
            </p>
            <Link className="ct-primary full" href="/dashboard/assistant">
              <Sparkles size={16} />
              {t("AI সহকারী খুলুন", "Open AI assistant")}
              <ArrowUpRight size={15} />
            </Link>
          </section>
          <Link className="ct-family-quick" href="/dashboard/family">
            <span>
              <GitBranch size={24} />
            </span>
            <div>
              <h3>{t("পরিবারের ট্রি", "Family tree")}</h3>
              <p>{t("আপনজন ও নথির সংযোগ", "People & document connections")}</p>
            </div>
            <ArrowUpRight size={18} />
          </Link>
          <Timeline t={t} />
        </aside>
      </div>
    </>
  );
}
export default function DashboardPage() {
  return (
    <CitizenShell>
      <Overview />
    </CitizenShell>
  );
}
