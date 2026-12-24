"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useDragControls } from "framer-motion";
import {
  GitBranch,
  Plus,
  Minus,
  Maximize2,
  Move,
  Users,
  ShieldCheck,
  AlertTriangle,
  FileText,
  Sparkles,
  Check,
} from "lucide-react";
import {
  CitizenShell,
  useCitizen,
  useDemoCollection,
} from "../../../components/CitizenShell";
import { CitizenDialog, StatusBadge } from "../../../components/CitizenUI";
import {
  seedFamily,
  relations,
  bi,
  type FamilyMember,
} from "../../../lib/citizen-data";
import { pick } from "../../../lib/assistant";
import { maskID, normalizeDigits, validID } from "../../../lib/demo-auth";
function FamilyContent() {
  const { en, t, session } = useCitizen();
  const {
    items: members,
    setItems: setMembers,
    storageError,
  } = useDemoCollection<FamilyMember>("family", seedFamily);
  const [selected, setSelected] = useState<FamilyMember | null>(null),
    [add, setAdd] = useState(false),
    [relation, setRelation] = useState("child"),
    [name, setName] = useState(""),
    [idType, setIDType] = useState<"nid" | "birth">("nid"),
    [number, setNumber] = useState(""),
    [consent, setConsent] = useState(false),
    [error, setError] = useState(""),
    [zoom, setZoom] = useState(0.8),
    [offset, setOffset] = useState({ x: 0, y: 0 });
  const viewport = useRef<HTMLDivElement>(null);
  const dragControls = useDragControls();
  const worldHeight = Math.max(850, ...members.map((m) => m.y + 180));
  const fit = () => {
    if (!viewport.current) return;
    const { clientWidth: w, clientHeight: h } = viewport.current;
    const z = Math.min(1, (w - 28) / 1040, (h - 28) / worldHeight);
    setZoom(z);
    setOffset({ x: (w - 1040 * z) / 2, y: (h - worldHeight * z) / 2 });
  };
  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      const w = el.clientWidth,
        h = el.clientHeight,
        z =
          w < 600 ? 0.65 : Math.min(1, (w - 28) / 1040, (h - 28) / worldHeight);
      setZoom(z);
      setOffset({ x: (w - 1040 * z) / 2, y: (h - worldHeight * z) / 2 });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [worldHeight]);
  const changeZoom = (delta: number) => {
    const z = Math.max(0.25, Math.min(1.65, zoom + delta));
    if (viewport.current) {
      const { clientWidth: w, clientHeight: h } = viewport.current;
      const ratio = z / zoom;
      setOffset((o) => ({
        x: w / 2 - (w / 2 - o.x) * ratio,
        y: h / 2 - (h / 2 - o.y) * ratio,
      }));
    }
    setZoom(z);
  };
  const nodeChecks = (member: FamilyMember) =>
    member.id === "father"
      ? t(
          "নমুনা জন্মতারিখ ১৯৯০; নাগরিকের জন্ম ২০০০। ব্যবধান মাত্র ১০ বছর। সম্ভাব্য তারিখ বা সম্পর্কের তথ্যগত অমিল — মূল নথি ও সম্মতি নিয়ে যাচাই প্রয়োজন।",
          "Sample birth year 1990; citizen birth year 2000. A 10-year gap may indicate a date or relationship data issue. Review originals with consent.",
        )
      : member.id === "mother" || member.id === "self"
        ? t(
            "নাগরিকের SSC-তে “রহিমা বেগম”, মায়ের নমুনা NID-তে “মোছাঃ রহিমা বেগম”। উপসর্গ বা বানানের সম্ভাব্য অমিল; পরিচয় বা সম্পর্ক ভুল হওয়ার প্রমাণ নয়।",
            "Citizen’s SSC says “Rahima Begum”; mother’s sample NID says “Mst. Rahima Begum”. A possible prefix or spelling difference, not proof of an incorrect identity or relationship.",
          )
        : member.added
          ? t(
              "সদস্যটি শুধু ডেমো ফর্মে যোগ হয়েছে। কোনো পরিচয় বা পারিবারিক সম্পর্ক যাচাই করা হয়নি।",
              "Added through the demo form only. No identity or family relationship has been verified.",
            )
          : t(
              "নমুনা ক্ষেত্রগুলোতে আপাত মিল আছে। এটি বাস্তব পরিচয় বা পারিবারিক সম্পর্কের প্রমাণ নয়।",
              "Sample fields appear consistent. This is not evidence of real identity or a family relationship.",
            );
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError(
        t(
          "কমপক্ষে দুই অক্ষরের নাম দিন।",
          "Enter a name with at least two characters.",
        ),
      );
      return;
    }
    if (!validID(idType, normalizeDigits(number))) {
      setError(
        t(
          idType === "nid"
            ? "এনআইডি ১০ অথবা ১৭ সংখ্যার হতে হবে।"
            : "জন্মনিবন্ধন ১৭ সংখ্যার হতে হবে।",
          idType === "nid"
            ? "NID must contain 10 or 17 digits."
            : "Birth registration must contain 17 digits.",
        ),
      );
      return;
    }
    if (!consent) {
      setError(t("সম্মতি নিশ্চিত করুন।", "Please confirm consent."));
      return;
    }
    const rel = relations.find((r) => r.key === relation)!;
    const count = members.filter((m) => m.added).length;
    const member: FamilyMember = {
      id: crypto.randomUUID(),
      name: bi(name.trim(), name.trim()),
      relation: rel.label,
      relationKey: relation,
      idType,
      number: normalizeDigits(number),
      status: "warning",
      parent: "self",
      x: 80 + (count % 3) * 320,
      y: 900 + Math.floor(count / 3) * 210,
      consent: true,
      added: true,
    };
    setMembers((all) => [...all, member]);
    setAdd(false);
    setSelected(member);
    setName("");
    setNumber("");
    setConsent(false);
    setError("");
  };
  const edges = members
    .filter((m) => m.parent)
    .map((m) => ({
      from: members.find((p) => p.id === m.parent)!,
      to: m,
      status: m.id === "self" ? "mismatch" : m.status,
    }));
  const mother = members.find((m) => m.id === "mother"),
    self = members.find((m) => m.id === "self");
  if (mother && self) edges.push({ from: mother, to: self, status: "warning" });
  return (
    <>
      <section className="ct-page-heading">
        <div>
          <span className="ns-kicker">
            <GitBranch size={13} />
            {t(
              "সম্পর্কের গল্প। নথির সংযোগ।",
              "CONNECTED PEOPLE. CLEARER DOCUMENTS.",
            )}
          </span>
          <h1>{t("পরিবারের ট্রি", "Family tree")}</h1>
          <p>
            {t(
              "এক নজরে আপনজন ও নথির সম্ভাব্য সংযোগ। সব সদস্য কাল্পনিক।",
              "Explore possible document connections across a fictional family.",
            )}
          </p>
        </div>
        <button
          className="ct-primary"
          onClick={() => {
            setError("");
            setAdd(true);
          }}
        >
          <Plus size={17} />
          {t("সদস্য যোগ করুন", "Add member")}
        </button>
      </section>
      <div className="ct-family-summary">
        {[
          {
            icon: Users,
            label: t("মোট সদস্য", "Total members"),
            value: members.length,
            color: "blue",
          },
          {
            icon: ShieldCheck,
            label: t("মিলে গেছে", "Consistent samples"),
            value: members.filter((m) => m.status === "ok").length,
            color: "green",
          },
          {
            icon: AlertTriangle,
            label: t("সম্ভাব্য অমিল", "Possible discrepancies"),
            value: members.filter((m) => m.status !== "ok").length,
            color: "amber",
          },
        ].map((s) => (
          <div key={s.label}>
            <span className={s.color}>
              <s.icon size={22} />
            </span>
            <div>
              <strong>{s.value.toLocaleString(en ? "en-US" : "bn-BD")}</strong>
              <p>{s.label}</p>
            </div>
          </div>
        ))}
      </div>
      {storageError && (
        <p role="alert">
          {t(
            "ডেমো তথ্য সংরক্ষণ করা যাচ্ছে না।",
            "Demo data could not be saved.",
          )}
        </p>
      )}
      <section className="ns-panel ct-tree-panel">
        <div className="ct-tree-heading">
          <div>
            <h2>{t("আমার পরিবারের মানচিত্র", "My family map")}</h2>
            <p>
              <Move size={12} />
              {t(
                "টেনে সরান · + / − দিয়ে বড়-ছোট করুন · সদস্যে ক্লিক করুন",
                "Drag to pan · use + / − to zoom · select a person",
              )}
            </p>
          </div>
          <span className="ct-demo-label">
            {t("কাল্পনিক পরিবার", "FICTIONAL FAMILY")}
          </span>
        </div>
        <div
          className="ct-tree-viewport"
          ref={viewport}
          onPointerDown={(event) => {
            if (!(event.target as HTMLElement).closest(".ct-tree-controls"))
              dragControls.start(event);
          }}
          data-testid="family-tree"
          data-zoom={zoom.toFixed(2)}
        >
          <div className="ct-tree-generation">
            {t("প্রজন্মের সংযোগ", "GENERATIONS, CONNECTED")}
          </div>
          <motion.div
            className="ct-tree-pan"
            style={{
              x: offset.x,
              y: offset.y,
              width: 1040,
              height: worldHeight,
            }}
            drag
            dragControls={dragControls}
            dragListener={false}
            dragMomentum={false}
            onDragEnd={(_, info) =>
              setOffset((o) => ({
                x: o.x + info.offset.x,
                y: o.y + info.offset.y,
              }))
            }
          >
            <div
              className="ct-tree-world"
              style={{ transform: `scale(${zoom})`, height: worldHeight }}
            >
              <svg width="1040" height={worldHeight} aria-hidden="true">
                {edges.map((edge, i) => {
                  const x1 = edge.from.x + 110,
                    y1 = edge.from.y + 124,
                    x2 = edge.to.x + 110,
                    y2 = edge.to.y;
                  return (
                    <path
                      key={i}
                      d={`M${x1} ${y1} V${(y1 + y2) / 2} H${x2} V${y2}`}
                      fill="none"
                      stroke={
                        edge.status === "ok"
                          ? "#74b7a1"
                          : edge.status === "mismatch"
                            ? "#e58e86"
                            : "#e2b66a"
                      }
                      strokeWidth="2.5"
                      strokeDasharray={edge.status === "ok" ? undefined : "7 5"}
                    />
                  );
                })}
                <path
                  d="M490 112 H590 M490 307 H590 M610 527 H710"
                  stroke="#91bbaa"
                  strokeWidth="2.5"
                  fill="none"
                />
              </svg>
              {members.map((m, i) => (
                <motion.button
                  key={m.id}
                  className={`ct-family-node ${m.status} ${m.id === "self" ? "is-self" : ""}`}
                  style={{ left: m.x, top: m.y }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: Math.min(i * 0.04, 0.3) }}
                  onClick={() => setSelected(m)}
                  data-testid={`family-node-${m.id}`}
                  aria-label={`${pick(m.name, en)} · ${pick(m.relation, en)}`}
                >
                  <span className={`ct-member-avatar avatar-${i % 5}`}>
                    {pick(m.name, en)
                      .split(" ")
                      .slice(0, 2)
                      .map((s) => s[0])
                      .join("")}
                  </span>
                  <span className="ct-node-copy">
                    <small>
                      {pick(m.relation, en)}
                      {m.id === "self" && <b>{t("আপনি", "YOU")}</b>}
                    </small>
                    <strong>{pick(m.name, en)}</strong>
                    <em>
                      {m.idType === "nid" ? "NID" : "BRN"} ·{" "}
                      {maskID(m.id === "self" ? session.id : m.number)}
                    </em>
                  </span>
                  <i className={`ct-status-dot ${m.status}`} />
                </motion.button>
              ))}
            </div>
          </motion.div>
          <div className="ct-tree-controls">
            <button
              aria-label={t("ছোট করুন", "Zoom out")}
              onClick={() => changeZoom(-0.15)}
            >
              <Minus size={18} />
            </button>
            <span>{Math.round(zoom * 100)}%</span>
            <button
              aria-label={t("বড় করুন", "Zoom in")}
              onClick={() => changeZoom(0.15)}
            >
              <Plus size={18} />
            </button>
            <i />
            <button
              aria-label={t("পুরো ট্রি দেখুন", "Fit tree to screen")}
              onClick={fit}
            >
              <Maximize2 size={17} />
            </button>
          </div>
        </div>
        <div className="ct-tree-legend">
          <span>
            <i className="ok" />
            {t("নমুনা তথ্য মিলে গেছে", "Consistent sample")}
          </span>
          <span>
            <i className="warning" />
            {t(
              "সম্ভাব্য বানান / তথ্যের অমিল",
              "Possible spelling / field issue",
            )}
          </span>
          <span>
            <i className="mismatch" />
            {t("বিশেষ পর্যালোচনা প্রয়োজন", "Needs closer review")}
          </span>
        </div>
      </section>
      <div className="ct-family-note">
        <img src="/mascot/family.webp" alt="সেতু" />
        <p>
          <strong>
            {t(
              "সংযোগ বুঝুন, সিদ্ধান্ত নয়।",
              "Understand connections, not conclusions.",
            )}
          </strong>
          {t(
            "সম্ভাব্য অমিল মানেই ভুল সম্পর্ক নয়। আসল নথি, সংশ্লিষ্ট ব্যক্তির সম্মতি ও অফিসের পর্যালোচনা ছাড়া সিদ্ধান্ত নেবেন না।",
            "A possible discrepancy does not mean an incorrect relationship. Review original documents with consent and the relevant office before drawing conclusions.",
          )}
        </p>
      </div>
      <CitizenDialog
        open={!!selected}
        onClose={() => setSelected(null)}
        drawer
        label={t("সদস্যের তথ্য · ডেমো", "Member details · Demo")}
      >
        {selected && (
          <div className="ct-drawer-content">
            <div className="ct-member-profile">
              <span className="ct-member-avatar">
                {pick(selected.name, en)[0]}
              </span>
              <h2>{pick(selected.name, en)}</h2>
              <p>
                {pick(selected.relation, en)} ·{" "}
                {selected.idType === "nid" ? "NID" : "BRN"}{" "}
                {maskID(selected.id === "self" ? session.id : selected.number)}
              </p>
              <StatusBadge status={selected.status} en={en} />
            </div>
            <section className={`ct-member-check ${selected.status}`}>
              <AlertTriangle size={20} />
              <h3>
                {selected.status === "ok"
                  ? t("নমুনা তথ্যের পর্যালোচনা", "Sample field review")
                  : t("সম্ভাব্য অমিল", "Possible discrepancy")}
              </h3>
              <p>{nodeChecks(selected)}</p>
            </section>
            <div className="ct-detail-section">
              <h3>{t("সদস্যের নমুনা নথি", "Member’s sample documents")}</h3>
              {[
                selected.idType === "nid"
                  ? t("জাতীয় পরিচয়পত্র", "National identity card")
                  : t("জন্মসনদ", "Birth certificate"),
                t(
                  "জন্মনিবন্ধনের নমুনা রেকর্ড",
                  "Sample birth registration record",
                ),
              ].map((d, i) => (
                <div className="ct-member-doc" key={i}>
                  <FileText size={20} />
                  <div>
                    <strong>{d}</strong>
                    <small>
                      {t("কাল্পনিক · আসল ফাইল নেই", "Fictional · no real file")}
                    </small>
                  </div>
                  <Check size={16} />
                </div>
              ))}
            </div>
            <Link
              className="ct-primary full"
              href={`/dashboard/assistant?q=${encodeURIComponent(t(`${pick(selected.name, false)}-এর পারিবারিক নথিতে সম্ভাব্য অমিল বুঝিয়ে দাও।`, `Explain the possible family document discrepancy for ${pick(selected.name, true)}.`))}`}
            >
              <Sparkles size={16} />
              {t("সেতুর সাহায্য নিন", "Ask Setu for help")}
            </Link>
            <p className="ct-small-note">
              {t(
                "ডেমো ট্রি কোনো আইনগত আত্মীয়তার প্রমাণ নয়।",
                "The demo tree does not prove legal kinship.",
              )}
            </p>
          </div>
        )}
      </CitizenDialog>
      <CitizenDialog
        open={add}
        onClose={() => setAdd(false)}
        label={t("সদস্য যোগ করুন · ডেমো", "Add member · Demo")}
      >
        <form className="ct-member-form" onSubmit={submit}>
          <p className="ct-small-note">
            {t(
              "কাল্পনিক তথ্য ব্যবহার করুন। কোনো সরকারি পরিচয় যাচাই হবে না।",
              "Use fictional data. No official identity verification takes place.",
            )}
          </p>
          <label className="ct-form-field">
            <span>{t("সম্পর্ক", "Relationship")}</span>
            <select
              value={relation}
              onChange={(e) => setRelation(e.target.value)}
            >
              {relations
                .filter((r) => r.key !== "self")
                .map((r) => (
                  <option key={r.key} value={r.key}>
                    {pick(r.label, en)}
                  </option>
                ))}
            </select>
          </label>
          <label className="ct-form-field">
            <span>{t("সদস্যের নাম", "Member name")}</span>
            <input
              value={name}
              maxLength={80}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("যেমন: সামিয়া হাসান", "e.g. Samia Hasan")}
              required
            />
          </label>
          <label className="ct-form-field">
            <span>{t("পরিচয়পত্রের ধরন", "ID type")}</span>
            <select
              value={idType}
              onChange={(e) => setIDType(e.target.value as "nid" | "birth")}
            >
              <option value="nid">{t("এনআইডি", "NID")}</option>
              <option value="birth">
                {t("জন্মনিবন্ধন", "Birth registration")}
              </option>
            </select>
          </label>
          <label className="ct-form-field">
            <span>{t("নম্বর", "ID number")}</span>
            <input
              value={number}
              inputMode="numeric"
              maxLength={17}
              onChange={(e) => setNumber(normalizeDigits(e.target.value))}
              placeholder={t("শুধু নমুনা নম্বর দিন", "Use a fictional number")}
              required
            />
          </label>
          <label className="ct-consent">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
            />
            <span>
              {t(
                "আমি এই কাল্পনিক সদস্যের তথ্য যোগ করার অনুমতি নিশ্চিত করছি। বাস্তবে সদস্য বা অপ্রাপ্তবয়স্কের অভিভাবকের সম্মতি প্রয়োজন।",
                "I confirm permission to add this fictional member. Real use requires the member’s consent or a minor’s guardian’s consent.",
              )}
            </span>
          </label>
          {error && (
            <p className="ct-form-error" role="alert">
              {error}
            </p>
          )}
          <button className="ct-primary full" type="submit">
            <Plus size={16} />
            {t("ডেমো সদস্য যোগ করুন", "Add demo member")}
          </button>
        </form>
      </CitizenDialog>
    </>
  );
}
export default function FamilyPage() {
  return (
    <CitizenShell>
      <FamilyContent />
    </CitizenShell>
  );
}
