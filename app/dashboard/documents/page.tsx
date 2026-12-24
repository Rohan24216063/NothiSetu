"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Files,
  Plus,
  Search,
  LayoutGrid,
  List,
  Table2,
  Upload,
  ScanLine,
  FileText,
  Check,
  ArrowUpRight,
  Sparkles,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import {
  CitizenShell,
  useCitizen,
  useDemoCollection,
} from "../../../components/CitizenShell";
import {
  CitizenDialog,
  DocumentCard,
  StatusBadge,
  docIcons,
} from "../../../components/CitizenUI";
import {
  seedDocuments,
  makeDocument,
  docTypes,
  fieldKeys,
  fieldLabels,
  type CitizenDocument,
  type DocumentType,
  type DocumentStatus,
} from "../../../lib/citizen-data";
import { pick } from "../../../lib/assistant";
function DocumentsContent() {
  const { en, t } = useCitizen();
  const {
    items: docs,
    setItems: setDocs,
    ready,
    storageError,
  } = useDemoCollection<CitizenDocument>("documents", seedDocuments);
  const [query, setQuery] = useState(""),
    [filter, setFilter] = useState("all"),
    [view, setView] = useState<"grid" | "list" | "matrix">("grid"),
    [selected, setSelected] = useState<CitizenDocument | null>(null),
    [upload, setUpload] = useState(false),
    [type, setType] = useState<DocumentType>("birth"),
    [filename, setFilename] = useState(""),
    [drag, setDrag] = useState(false),
    [scanning, setScanning] = useState(false),
    [progress, setProgress] = useState(0),
    [added, setAdded] = useState<CitizenDocument | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const initialQuery = useRef(false);
  useEffect(() => {
    if (!ready || initialQuery.current) return;
    initialQuery.current = true;
    const params = new URLSearchParams(window.location.search);
    if (params.get("view") === "matrix") setView("matrix");
    const id = params.get("doc");
    if (id) {
      const doc = docs.find((d) => d.id === id && d.status !== "missing");
      if (doc) setSelected(doc);
    }
  }, [ready, docs]);
  useEffect(() => {
    if (!scanning) return;
    const timer = setInterval(
      () => setProgress((p) => Math.min(100, p + 8)),
      110,
    );
    return () => clearInterval(timer);
  }, [scanning]);
  useEffect(() => {
    if (!scanning || progress < 100) return;
    const doc = makeDocument(type, true);
    setDocs((all) => [
      ...all.filter((d) => !(d.type === type && d.status === "missing")),
      doc,
    ]);
    setAdded(doc);
    setScanning(false);
  }, [progress, scanning, type, setDocs]);
  const closeUpload = () => {
    setUpload(false);
    setScanning(false);
    setProgress(0);
    setFilename("");
    setAdded(null);
  };
  const openUpload = (preferred?: DocumentType) => {
    setType(preferred || "birth");
    setAdded(null);
    setFilename("");
    setProgress(0);
    setUpload(true);
  };
  const filtered = docs.filter(
    (d) =>
      (filter === "all" || d.status === filter) &&
      [pick(d.title, en), pick(d.issuer, en), d.type]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const question = selected
    ? t(
        `${pick(selected.title, false)}-এ কোন কোন তথ্যের সম্ভাব্য অমিল আছে? মায়ের নাম সংশোধনের ধাপ দেখাও।`,
        `Which fields may differ on my ${pick(selected.title, true)}? Show correction steps for the mother’s name.`,
      )
    : "";
  return (
    <>
      <section className="ct-page-heading">
        <div>
          <span className="ns-kicker">
            <Files size={13} />
            {t("একটি পরিসর। সব নথি।", "ONE SPACE. YOUR DOCUMENTS.")}
          </span>
          <h1>
            {t("আমার ডকুমেন্ট", "My documents")}
            <span>
              {docs
                .filter((d) => d.status !== "missing")
                .length.toLocaleString(en ? "en-US" : "bn-BD")}
            </span>
          </h1>
          <p>
            {t(
              "প্রতিটি নথির গল্প বুঝুন। অমিল থাকলে, আগে থেকেই জানুন।",
              "Understand each document. Spot possible differences before the next step.",
            )}
          </p>
        </div>
        <button className="ct-primary" onClick={() => openUpload()}>
          <Plus size={17} />
          {t("নথি যোগ করুন", "Add document")}
        </button>
      </section>
      <div className="ct-doc-summary">
        <div>
          <ShieldCheck size={19} />
          <span>
            {t("তথ্য মিলে গেছে", "Consistent samples")}
            <strong>
              {docs
                .filter((d) => d.status === "ok")
                .length.toLocaleString(en ? "en-US" : "bn-BD")}
            </strong>
          </span>
        </div>
        <div>
          <ScanLine size={19} />
          <span>
            {t("পর্যালোচনা প্রয়োজন", "Needs review")}
            <strong>
              {docs
                .filter(
                  (d) => d.status === "warning" || d.status === "mismatch",
                )
                .length.toLocaleString(en ? "en-US" : "bn-BD")}
            </strong>
          </span>
        </div>
        <p>
          {t(
            "সব নথি কাল্পনিক। এটি আসল OCR বা সরকারি যাচাই নয়।",
            "All documents are fictional. This is not real OCR or government verification.",
          )}
        </p>
      </div>
      {storageError && (
        <p role="alert" className="ct-storage-error">
          {t(
            "ব্রাউজারে সংরক্ষণে সমস্যা হয়েছে। স্টোরেজ অনুমতি পরীক্ষা করুন।",
            "Browser storage is unavailable. Check storage permissions.",
          )}
        </p>
      )}
      <section className="ns-panel ct-doc-workspace">
        <div className="ct-document-toolbar">
          <div className="ct-search">
            <Search size={17} />
            <input
              aria-label={t("ডকুমেন্ট খুঁজুন", "Search documents")}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(
                "নথির নাম দিয়ে খুঁজুন…",
                "Search by document name…",
              )}
            />
          </div>
          <div
            className="ct-view-toggle"
            role="group"
            aria-label={t("দেখার ধরন", "Document view")}
          >
            {(
              [
                { key: "grid", icon: LayoutGrid, bn: "গ্রিড", en: "Grid" },
                { key: "list", icon: List, bn: "তালিকা", en: "List" },
                {
                  key: "matrix",
                  icon: Table2,
                  bn: "তুলনা ম্যাট্রিক্স",
                  en: "Comparison matrix",
                },
              ] as const
            ).map((v) => (
              <button
                key={v.key}
                aria-label={t(v.bn, v.en)}
                aria-pressed={view === v.key}
                className={view === v.key ? "active" : ""}
                onClick={() => setView(v.key)}
              >
                <v.icon size={17} />
                {v.key === "matrix" && <span>{t("তুলনা", "Compare")}</span>}
              </button>
            ))}
          </div>
        </div>
        <div className="ct-doc-filterbar">
          <div
            className="ct-filters"
            role="group"
            aria-label={t("নথির অবস্থা", "Document status")}
          >
            {[
              { key: "all", bn: "সব", en: "All" },
              { key: "ok", bn: "ঠিক আছে", en: "Consistent" },
              { key: "warning", bn: "সতর্কতা", en: "Warning" },
              { key: "mismatch", bn: "অমিল", en: "Mismatch" },
            ].map((f) => (
              <button
                key={f.key}
                className={filter === f.key ? "active" : ""}
                aria-pressed={filter === f.key}
                onClick={() => setFilter(f.key)}
              >
                {t(f.bn, f.en)}
                <span>
                  {
                    docs.filter((d) => f.key === "all" || d.status === f.key)
                      .length
                  }
                </span>
              </button>
            ))}
          </div>
          <small>
            {t("নমুনা তথ্য · ঢাকা সময়", "Sample data · Dhaka time")}
          </small>
        </div>
        {!ready ? (
          <p className="ct-empty">
            {t("নথি তৈরি হচ্ছে…", "Preparing documents…")}
          </p>
        ) : filtered.length === 0 ? (
          <div className="ct-empty">
            <Search size={28} />
            <h3>{t("কোনো নথি পাওয়া যায়নি", "No documents found")}</h3>
            <p>
              {t(
                "অন্য শব্দ বা ফিল্টার দিয়ে চেষ্টা করুন।",
                "Try another search or filter.",
              )}
            </p>
          </div>
        ) : view === "grid" ? (
          <div className="ct-doc-grid">
            {filtered.map((doc) => (
              <DocumentCard
                key={doc.id}
                doc={doc}
                en={en}
                onClick={() =>
                  doc.status === "missing"
                    ? openUpload(doc.type)
                    : setSelected(doc)
                }
              />
            ))}
          </div>
        ) : view === "list" ? (
          <div className="ct-document-list">
            {filtered.map((doc) => {
              const Icon = docIcons[doc.type];
              return (
                <button
                  className="ct-document-row"
                  key={doc.id}
                  onClick={() =>
                    doc.status === "missing"
                      ? openUpload(doc.type)
                      : setSelected(doc)
                  }
                >
                  <span className={`ct-document-icon icon-${doc.type}`}>
                    <Icon size={23} />
                  </span>
                  <div>
                    <h3>{pick(doc.title, en)}</h3>
                    <p>{pick(doc.issuer, en)}</p>
                  </div>
                  <StatusBadge en={en} status={doc.status} />
                  <ArrowUpRight size={17} />
                </button>
              );
            })}
          </div>
        ) : (
          <div
            className="ct-matrix"
            tabIndex={0}
            aria-label={t(
              "নথির তথ্য তুলনা ম্যাট্রিক্স",
              "Document field comparison matrix",
            )}
          >
            <table>
              <thead>
                <tr>
                  <th>{t("তথ্য", "Field")}</th>
                  {filtered
                    .filter((d) => d.status !== "missing")
                    .map((d) => (
                      <th key={d.id}>
                        <button onClick={() => setSelected(d)}>
                          {pick(d.title, en)}
                          <ArrowUpRight size={11} />
                        </button>
                      </th>
                    ))}
                </tr>
              </thead>
              <tbody>
                {fieldKeys.map((field) => (
                  <tr key={field}>
                    <th>{pick(fieldLabels[field], en)}</th>
                    {filtered
                      .filter((d) => d.status !== "missing")
                      .map((doc) => (
                        <td
                          key={doc.id}
                          className={`field-${doc.fields[field].status}`}
                        >
                          <span>{pick(doc.fields[field].value, en)}</span>
                          {doc.fields[field].status === "ok" ? (
                            <Check size={12} />
                          ) : (
                            <ScanLine size={12} />
                          )}
                        </td>
                      ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              {t(
                "সবুজ = সম্ভাব্য মিল · হলুদ = যাচাই বাকি · লাল = সম্ভাব্য অমিল। এগুলো চূড়ান্ত সিদ্ধান্ত নয়।",
                "Green = possible consistency · amber = review · red = possible mismatch. These are not final determinations.",
              )}
            </p>
          </div>
        )}
      </section>
      <div className="ct-document-helper">
        <img src="/mascot/inspect.webp" alt="সেতু" />
        <div>
          <h3>
            {t(
              "নথির কোনো তথ্য বুঝতে অসুবিধা?",
              "Need a hand understanding a field?",
            )}
          </h3>
          <p>
            {t(
              "সেতু নমুনা নথি মিলিয়ে, সহজ করে বোঝাতে পারে।",
              "Setu can compare sample fields and explain the next steps.",
            )}
          </p>
        </div>
        <Link href="/dashboard/assistant">
          {t("সেতুকে জিজ্ঞেস করুন", "Ask Setu")}
          <ArrowRight size={15} />
        </Link>
      </div>
      <CitizenDialog
        open={!!selected}
        onClose={() => setSelected(null)}
        drawer
        label={t("নথির বিস্তারিত", "Document details")}
      >
        {selected && (
          <div className="ct-drawer-content">
            <div className="ct-detail-title">
              <span className={`ct-document-icon icon-${selected.type}`}>
                <FileText size={29} />
              </span>
              <div>
                <h2>{pick(selected.title, en)}</h2>
                <p>{pick(selected.issuer, en)}</p>
              </div>
            </div>
            <StatusBadge en={en} status={selected.status} />
            <div className="ct-paper-preview">
              <span>NOTHISETU · DEMO</span>
              <div className="ct-preview-seal">
                <ShieldCheck size={30} />
              </div>
              <h3>{pick(selected.title, en)}</h3>
              <small>{t("এটি আসল নথি নয়", "NOT A REAL DOCUMENT")}</small>
              <div className="ct-preview-lines">
                <i />
                <i />
                <i />
              </div>
              <strong>{pick(selected.fields.name.value, en)}</strong>
              <p>
                {t(
                  "কাল্পনিক নমুনা · আইনগত ব্যবহারযোগ্য নয়",
                  "Fictional sample · not valid for legal use",
                )}
              </p>
              <b>DEMO</b>
            </div>
            <div className="ct-detail-section">
              <h3>{t("তোলা তথ্য ও তুলনা", "Extracted fields & comparison")}</h3>
              <p>
                {t(
                  "অন্য নমুনা নথির সাথে তুলনা; মানুষের যাচাই প্রয়োজন।",
                  "Compared with other fictional documents; human review is required.",
                )}
              </p>
              {fieldKeys.map((field) => (
                <div
                  key={field}
                  className={`ct-field-row field-${selected.fields[field].status}`}
                >
                  <div>
                    <small>{pick(fieldLabels[field], en)}</small>
                    <strong>{pick(selected.fields[field].value, en)}</strong>
                  </div>
                  <StatusBadge status={selected.fields[field].status} en={en} />
                </div>
              ))}
            </div>
            <Link
              className="ct-primary full"
              href={`/dashboard/assistant?q=${encodeURIComponent(question)}`}
            >
              <Sparkles size={16} />
              {t("AI সহকারীকে জিজ্ঞেস করো", "Ask the AI assistant")}
              <ArrowUpRight size={15} />
            </Link>
            <p className="ct-small-note">
              {t(
                "এখানে দেখানো OCR তথ্য সম্পূর্ণ কল্পিত। কোনো মূল নথি সংরক্ষিত নেই।",
                "Displayed OCR fields are fictional. No original document is stored.",
              )}
            </p>
          </div>
        )}
      </CitizenDialog>
      <CitizenDialog
        open={upload}
        onClose={closeUpload}
        label={t("নথি যোগ করুন · ডেমো", "Add document · Demo")}
      >
        {added ? (
          <div className="ct-upload-success">
            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}>
              <Check size={38} />
            </motion.span>
            <h2>{t("নমুনা নথি যোগ হয়েছে!", "Sample document added!")}</h2>
            <p>
              {t(
                "কল্পিত OCR তথ্য দিয়ে কার্ড তৈরি হয়েছে। আসল ফাইল পড়া বা আপলোড করা হয়নি।",
                "A card was created using fictional OCR data. No real file was read or uploaded.",
              )}
            </p>
            <button
              className="ct-primary"
              onClick={() => {
                const doc = added;
                closeUpload();
                setSelected(doc);
              }}
            >
              {t("নথি দেখুন", "View document")}
              <ArrowRight size={16} />
            </button>
          </div>
        ) : (
          <div className="ct-upload-body">
            <p className="ct-small-note">
              {t(
                "শুধু ডেমো। আসল ব্যক্তিগত নথি দেবেন না। ফাইলের তথ্য পড়া বা আপলোড হবে না।",
                "Demo only. Do not use real personal documents. File content is not read or uploaded.",
              )}
            </p>
            <label className="ct-form-field">
              <span>{t("নথির ধরন", "Document type")}</span>
              <select
                value={type}
                disabled={scanning}
                onChange={(e) => setType(e.target.value as DocumentType)}
              >
                {docTypes.map((d) => (
                  <option key={d.type} value={d.type}>
                    {pick(d.title, en)}
                  </option>
                ))}
              </select>
            </label>
            <div
              className={`ct-dropzone ${drag ? "drag" : ""} ${scanning ? "scanning" : ""}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDrag(true);
              }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDrag(false);
                if (!scanning && e.dataTransfer.files[0])
                  setFilename(e.dataTransfer.files[0].name);
              }}
            >
              <Upload size={28} />
              <h3>
                {filename ||
                  t(
                    "ছেড়ে দিন, অথবা ফাইল বেছে নিন",
                    "Drop a file, or choose one",
                  )}
              </h3>
              <p>PDF, JPG, PNG · {t("শুধু নাম দেখা হবে", "filename only")}</p>
              <input
                ref={input}
                type="file"
                hidden
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => {
                  if (e.target.files?.[0]) setFilename(e.target.files[0].name);
                }}
              />
              <button
                className="ct-secondary"
                disabled={scanning}
                onClick={() => input.current?.click()}
              >
                {t("ফাইল বেছে নিন", "Choose file")}
              </button>
              <button
                className="ct-inline-button"
                disabled={scanning}
                onClick={() => setFilename("sample-document.pdf")}
              >
                {t("নমুনা ফাইল ব্যবহার করুন", "Use a sample file")}
              </button>
            </div>
            {scanning && (
              <div className="ct-scan-progress" role="status">
                <div>
                  <ScanLine size={17} />
                  <span>
                    {progress < 45
                      ? t("ডেমো স্ক্যান চলছে…", "Demo scan in progress…")
                      : progress < 85
                        ? t(
                            "কল্পিত তথ্য সাজানো হচ্ছে…",
                            "Preparing fictional fields…",
                          )
                        : t(
                            "নমুনা তুলনা সম্পন্ন হচ্ছে…",
                            "Completing sample comparison…",
                          )}
                  </span>
                  <strong>{progress}%</strong>
                </div>
                <div className="ct-progress-track">
                  <motion.i animate={{ width: progress + "%" }} />
                </div>
              </div>
            )}
            <button
              className="ct-primary full"
              disabled={!filename || scanning}
              onClick={() => {
                setProgress(0);
                setScanning(true);
              }}
            >
              <ScanLine size={17} />
              {scanning
                ? t("ডেমো প্রক্রিয়া চলছে…", "Demo processing…")
                : t("ডেমো স্ক্যান শুরু করুন", "Start demo scan")}
            </button>
          </div>
        )}
      </CitizenDialog>
    </>
  );
}
export default function DocumentsPage() {
  return (
    <CitizenShell>
      <DocumentsContent />
    </CitizenShell>
  );
}
