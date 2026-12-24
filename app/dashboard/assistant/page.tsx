"use client";
import {
  useEffect,
  useRef,
  useState,
  useMemo,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Plus,
  Search,
  ArrowLeft,
  MoreHorizontal,
  Pencil,
  Trash2,
  X,
  PanelLeft,
  PanelRight,
  Sparkles,
  ArrowUpRight,
  ArrowUp,
  Paperclip,
  Mic,
  Square,
  Copy,
  ThumbsUp,
  ThumbsDown,
  RotateCcw,
  ChevronDown,
  ShieldCheck,
  FileText,
  Check,
  MessageSquare,
  ListChecks,
  Clock,
  WandSparkles,
  LogOut,
} from "lucide-react";
import {
  DemoBrand,
  LanguageButton,
  useLanguage,
} from "../../../components/DemoUI";
import { citizenNav } from "../../../components/CitizenShell";
import { AssistantCards } from "../../../components/AssistantCards";
import {
  getSession,
  maskID,
  signOut,
  type DemoSession,
} from "../../../lib/demo-auth";
import {
  getAssistantReply,
  pick,
  seedConversations,
  suggestions,
  type Conversation,
  type ChatMessage,
  type AssistantMode,
} from "../../../lib/assistant";
const day = (date: number) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
export default function AssistantPage() {
  const { en, t, toggle } = useLanguage(),
    router = useRouter(),
    reduce = useReducedMotion();
  const [session, setSession] = useState<DemoSession | null>(null),
    [chats, setChats] = useState<Conversation[]>([]),
    [active, setActive] = useState<string | null>(null),
    [loaded, setLoaded] = useState(false),
    [input, setInput] = useState(""),
    [mode, setMode] = useState<AssistantMode>("ask"),
    [files, setFiles] = useState<string[]>([]),
    [search, setSearch] = useState(""),
    [side, setSide] = useState(false),
    [evidence, setEvidence] = useState(false),
    [selected, setSelected] = useState<string | null>(null),
    [generating, setGenerating] = useState<string | null>(null),
    [toast, setToast] = useState(""),
    [menu, setMenu] = useState<string | null>(null),
    [edit, setEdit] = useState<{
      id: string;
      kind: "rename" | "delete";
      value: string;
    } | null>(null),
    [copied, setCopied] = useState<string | null>(null);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) setInput(q.slice(0, 2000));
  }, []);
  const controller = useRef<AbortController | null>(null),
    storeKey = useRef(""),
    scroll = useRef<HTMLDivElement>(null),
    textarea = useRef<HTMLTextAreaElement>(null),
    nearBottom = useRef(true);
  useEffect(() => {
    const s = getSession();
    if (!s) {
      router.replace("/login");
      return;
    }
    setSession(s);
    const k = `nothisetu:assistant:chats:v1:${s.type}:${s.id}`;
    storeKey.current = k;
    try {
      const raw = localStorage.getItem(k);
      const data = raw ? JSON.parse(raw) : seedConversations();
      if (
        !Array.isArray(data) ||
        data.some(
          (c) =>
            !c ||
            typeof c.id !== "string" ||
            typeof c.updated !== "number" ||
            !Number.isFinite(c.updated) ||
            !c.title ||
            typeof c.title.bn !== "string" ||
            typeof c.title.en !== "string" ||
            !Array.isArray(c.messages) ||
            c.messages.some(
              (m: ChatMessage) =>
                !m ||
                typeof m.id !== "string" ||
                (m.role !== "user" && m.role !== "assistant") ||
                (m.role === "user" && typeof m.text !== "string") ||
                (m.reply &&
                  (!m.reply.text ||
                    typeof m.reply.text.bn !== "string" ||
                    typeof m.reply.text.en !== "string" ||
                    !Array.isArray(m.reply.evidence) ||
                    m.reply.evidence.some(
                      (e) =>
                        !e ||
                        typeof e.document !== "string" ||
                        typeof e.confidence !== "number" ||
                        !e.field ||
                        !e.value ||
                        !e.rule ||
                        [e.field, e.value, e.rule].some(
                          (v) =>
                            typeof v.bn !== "string" ||
                            typeof v.en !== "string",
                        ),
                    ))),
            ),
        )
      )
        throw new Error("Invalid history");
      setChats(
        data.map((c) => ({
          ...c,
          messages: c.messages.map((m: ChatMessage) =>
            m.status === "thinking" || m.status === "streaming"
              ? { ...m, status: "stopped" }
              : m,
          ),
        })),
      );
    } catch {
      setChats(seedConversations());
      setToast(
        t(
          "ইতিহাস লোড করা যায়নি। নতুন ডেমো ইতিহাস দেখাচ্ছি।",
          "Could not load history. Showing fresh demo conversations.",
        ),
      );
    }
    setLoaded(true);
    const check = () => {
      if (!getSession()) {
        controller.current?.abort();
        router.replace("/login");
      }
    };
    const timer = setInterval(check, 15000);
    window.addEventListener("storage", check);
    return () => {
      clearInterval(timer);
      window.removeEventListener("storage", check);
      controller.current?.abort();
    };
  }, [router]);
  useEffect(() => {
    if (!loaded || !storeKey.current) return;
    try {
      localStorage.setItem(storeKey.current, JSON.stringify(chats));
    } catch {
      setToast(
        t(
          "ইতিহাস সংরক্ষণ করা যায়নি। স্টোরেজ অনুমতি/জায়গা পরীক্ষা করুন।",
          "Could not save history. Check browser storage space and permissions.",
        ),
      );
    }
  }, [chats, loaded]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 4000);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    const el = textarea.current;
    if (el) {
      el.style.height = "auto";
      el.style.height = Math.min(132, el.scrollHeight) + "px";
    }
  }, [input]);
  const conversation = chats.find((c) => c.id === active);
  const messages = conversation?.messages || [];
  useEffect(() => {
    if (nearBottom.current && scroll.current)
      scroll.current.scrollTop = scroll.current.scrollHeight;
  }, [messages, active]);
  useEffect(() => {
    if (!side && !evidence && !edit) return;
    const key = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        setSide(false);
        setEvidence(false);
        setEdit(null);
        setMenu(null);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [side, evidence, edit]);
  const patch = (
    chatId: string,
    messageId: string,
    change: Partial<ChatMessage>,
  ) =>
    setChats((all) =>
      all.map((c) =>
        c.id === chatId
          ? {
              ...c,
              messages: c.messages.map((m) =>
                m.id === messageId ? { ...m, ...change } : m,
              ),
            }
          : c,
      ),
    );
  const stop = () => {
    controller.current?.abort();
    controller.current = null;
    setGenerating(null);
    setChats((all) =>
      all.map((c) => ({
        ...c,
        messages: c.messages.map((m) =>
          m.status === "thinking" || m.status === "streaming"
            ? { ...m, status: "stopped" }
            : m,
        ),
      })),
    );
  };
  const newChat = () => {
    stop();
    setActive(null);
    setSelected(null);
    setInput("");
    setFiles([]);
    setSide(false);
    setMenu(null);
    nearBottom.current = true;
    textarea.current?.focus();
  };
  const openChat = (id: string) => {
    stop();
    setActive(id);
    setSelected(null);
    setInput("");
    setFiles([]);
    setSide(false);
    setMenu(null);
    nearBottom.current = true;
  };
  const generate = async (
    chatId: string,
    q: string,
    messageMode: AssistantMode,
    replaceId?: string,
  ) => {
    const ac = new AbortController();
    controller.current = ac;
    const id = replaceId || crypto.randomUUID();
    setGenerating(id);
    setSelected(id);
    nearBottom.current = true;
    if (replaceId)
      patch(chatId, id, {
        status: "thinking",
        reply: undefined,
        shown: 0,
        approval: undefined,
        vote: undefined,
      });
    else
      setChats((all) =>
        all.map((c) =>
          c.id === chatId
            ? {
                ...c,
                messages: [
                  ...c.messages,
                  {
                    id,
                    role: "assistant",
                    status: "thinking",
                    mode: messageMode,
                  },
                ],
              }
            : c,
        ),
      );
    try {
      const reply = await getAssistantReply({
        question: q,
        mode: messageMode,
        signal: ac.signal,
      });
      if (ac.signal.aborted) return;
      patch(chatId, id, {
        reply,
        status: "streaming",
        shown: 0,
        approval: reply.kind === "draft" ? "pending" : undefined,
      });
      const text = pick(reply.text, en);
      for (let i = 0; i <= text.length; i += reduce ? 30 : 5) {
        if (ac.signal.aborted) return;
        patch(chatId, id, { shown: i });
        await new Promise((r) => setTimeout(r, reduce ? 12 : 18));
      }
      if (!ac.signal.aborted)
        patch(chatId, id, { status: "complete", shown: undefined });
    } catch (error) {
      if (!ac.signal.aborted) {
        patch(chatId, id, { status: "error" });
        setToast(
          t(
            "উত্তর তৈরি হয়নি। আবার চেষ্টা করুন।",
            "Could not create a reply. Please try again.",
          ),
        );
      }
    } finally {
      if (controller.current === ac) {
        controller.current = null;
        setGenerating(null);
      }
    }
  };
  const send = (q = input) => {
    if (!q.trim() || generating) return;
    let chatId = active;
    if (!chatId) {
      chatId = crypto.randomUUID();
      setChats((all) => [
        {
          id: chatId!,
          title: { bn: q.trim().slice(0, 55), en: q.trim().slice(0, 55) },
          updated: Date.now(),
          messages: [],
        },
        ...all,
      ]);
      setActive(chatId);
    }
    const user: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      text: q.trim(),
      attachments: files,
      mode,
    };
    setChats((all) =>
      all.map((c) =>
        c.id === chatId
          ? { ...c, updated: Date.now(), messages: [...c.messages, user] }
          : c,
      ),
    );
    setInput("");
    setFiles([]);
    void generate(chatId, q, mode);
  };
  const regenerate = (messageId: string) => {
    if (!active || generating) return;
    const at = messages.findIndex((m) => m.id === messageId);
    const question = messages
      .slice(0, at)
      .reverse()
      .find((m) => m.role === "user");
    if (question)
      void generate(
        active,
        question.text || "",
        question.mode || "ask",
        messageId,
      );
  };
  const copy = async (message: ChatMessage) => {
    if (!message.reply) return;
    try {
      await navigator.clipboard.writeText(
        pick(message.reply.text, en).slice(
          0,
          message.status === "stopped" ? message.shown : undefined,
        ),
      );
      setCopied(message.id);
      setTimeout(() => setCopied(null), 1800);
    } catch {
      setToast(
        t(
          "কপি করা যায়নি। লেখা নির্বাচন করে কপি করুন।",
          "Could not copy. Select the text and copy manually.",
        ),
      );
    }
  };
  const filtered = useMemo(
    () =>
      chats
        .filter((c) =>
          pick(c.title, en).toLowerCase().includes(search.toLowerCase()),
        )
        .sort((a, b) => b.updated - a.updated),
    [chats, search, en],
  );
  const groups = [
    {
      key: "today",
      label: t("আজ", "Today"),
      items: filtered.filter((c) => day(c.updated) === day(Date.now())),
    },
    {
      key: "yesterday",
      label: t("গতকাল", "Yesterday"),
      items: filtered.filter(
        (c) => day(c.updated) === day(Date.now() - 86400000),
      ),
    },
    {
      key: "week",
      label: t("আগের ৭ দিন", "Previous 7 days"),
      items: filtered.filter(
        (c) =>
          day(c.updated) !== day(Date.now()) &&
          day(c.updated) !== day(Date.now() - 86400000) &&
          Date.now() - c.updated <= 7 * 86400000,
      ),
    },
    {
      key: "older",
      label: t("আরও আগে", "Earlier"),
      items: filtered.filter((c) => Date.now() - c.updated > 7 * 86400000),
    },
  ];
  const selectedMessage =
    messages.find((m) => m.id === selected) ||
    [...messages].reverse().find((m) => m.role === "assistant" && m.reply);
  const evidenceItems = selectedMessage?.reply?.evidence || [];
  const suggestionIcons = [ShieldCheck, WandSparkles, Clock, ListChecks];
  if (!session || !loaded)
    return (
      <div className="ns-loading">
        <Sparkles size={28} />
        {t("সেতু প্রস্তুত হচ্ছে…", "Setu is getting ready…")}
      </div>
    );
  return (
    <div className={`sa-app ${en ? "english" : ""}`}>
      <nav
        className="ct-bottom-nav"
        aria-label={t("মোবাইল নাগরিক মেনু", "Mobile citizen navigation")}
      >
        {citizenNav.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            aria-current={
              n.href === "/dashboard/assistant" ? "page" : undefined
            }
            className={n.href === "/dashboard/assistant" ? "active" : ""}
          >
            <n.icon size={19} />
            <span>{en ? n.label.en : n.label.bn}</span>
          </Link>
        ))}
      </nav>
      <AnimatePresence>
        {(side || evidence) && (
          <motion.button
            className="sa-drawer-shade"
            aria-label={t("প্যানেল বন্ধ করুন", "Close panels")}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setSide(false);
              setEvidence(false);
            }}
          />
        )}
      </AnimatePresence>
      <aside
        className={`sa-history ${side ? "open" : ""}`}
        aria-label={t("কথোপকথনের ইতিহাস", "Conversation history")}
      >
        <div className="sa-history-brand">
          <DemoBrand />
          <button
            className="sa-mobile-only sa-icon"
            aria-label={t("ইতিহাস বন্ধ করুন", "Close history")}
            onClick={() => setSide(false)}
          >
            <X size={19} />
          </button>
        </div>
        <Link className="sa-back" href="/dashboard">
          <ArrowLeft size={14} />
          {t("ড্যাশবোর্ডে ফিরুন", "Back to dashboard")}
        </Link>
        <nav
          className="sa-citizen-links"
          aria-label={t("নাগরিক মেনু", "Citizen navigation")}
        >
          {citizenNav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={
                n.href === "/dashboard/assistant" ? "page" : undefined
              }
            >
              <n.icon size={15} />
              {en ? n.label.en : n.label.bn}
            </Link>
          ))}
        </nav>
        <button className="sa-new" onClick={newChat}>
          <Plus size={17} />
          {t("নতুন কথোপকথন", "New conversation")}
          <span>＋</span>
        </button>
        <div className="sa-history-search">
          <Search size={15} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("কথোপকথন খুঁজুন…", "Search conversations…")}
            aria-label={t("কথোপকথন খুঁজুন", "Search conversations")}
          />
        </div>
        <div className="sa-history-list">
          {groups.map(
            (g) =>
              g.items.length > 0 && (
                <section key={g.key}>
                  <h3>{g.label}</h3>
                  {g.items.map((c) => (
                    <div
                      key={c.id}
                      className={`sa-history-item ${active === c.id ? "active" : ""}`}
                    >
                      <button
                        className="sa-history-title"
                        onClick={() => openChat(c.id)}
                        title={pick(c.title, en)}
                      >
                        <MessageSquare size={14} />
                        <span>{pick(c.title, en)}</span>
                      </button>
                      <button
                        className="sa-history-more"
                        aria-label={`${t("কথোপকথনের মেনু", "Conversation menu")}: ${pick(c.title, en)}`}
                        onClick={() => setMenu(menu === c.id ? null : c.id)}
                        aria-expanded={menu === c.id}
                      >
                        <MoreHorizontal size={17} />
                      </button>
                      {menu === c.id && (
                        <div className="sa-history-menu">
                          <button
                            onClick={() => {
                              setEdit({
                                id: c.id,
                                kind: "rename",
                                value: pick(c.title, en),
                              });
                              setMenu(null);
                            }}
                          >
                            <Pencil size={13} />
                            {t("নাম বদলান", "Rename")}
                          </button>
                          <button
                            onClick={() => {
                              setEdit({
                                id: c.id,
                                kind: "delete",
                                value: pick(c.title, en),
                              });
                              setMenu(null);
                            }}
                          >
                            <Trash2 size={13} />
                            {t("মুছুন", "Delete")}
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </section>
              ),
          )}
          {filtered.length === 0 && (
            <p className="sa-no-history">
              {t("কোনো কথোপকথন পাওয়া যায়নি।", "No conversations found.")}
            </p>
          )}
        </div>
        <div className="sa-history-profile">
          <span className="sa-profile-avatar">{session.demo ? "র" : "ন"}</span>
          <div>
            <strong>
              {session.demo
                ? t("রাকিব হাসান", "Rakib Hasan")
                : t("ডেমো নাগরিক", "Demo citizen")}
            </strong>
            <small>
              {session.type === "nid" ? "NID" : "BRN"} · {maskID(session.id)}
            </small>
          </div>
          <button
            className="sa-icon"
            aria-label={t("লগআউট", "Log out")}
            onClick={() => {
              stop();
              try {
                signOut();
                router.replace("/login");
              } catch {
                setToast(
                  t("স্টোরেজ পরীক্ষা করুন।", "Check storage permissions."),
                );
              }
            }}
          >
            <LogOut size={16} />
          </button>
        </div>
      </aside>
      <main className="sa-main">
        <header className="sa-header">
          <button
            className="sa-icon sa-mobile-only"
            aria-label={t("ইতিহাস খুলুন", "Open history")}
            aria-expanded={side}
            onClick={() => {
              setSide(!side);
              setEvidence(false);
            }}
          >
            <PanelLeft size={20} />
          </button>
          <div className="sa-header-title">
            <span className="sa-header-mark">
              <Sparkles size={16} />
            </span>
            <div>
              <strong>
                {t("সেতু সহকারী", "Setu assistant")}
                <ChevronDown size={12} />
              </strong>
              <small>
                {mode === "ask"
                  ? t("ভাবনা থেকে পরিষ্কার উত্তর", "From questions to clarity")
                  : t(
                      "খসড়া প্রস্তুতি, সিদ্ধান্ত আপনার",
                      "AI prepares. You decide.",
                    )}
              </small>
            </div>
          </div>
          <div className="sa-header-actions">
            <LanguageButton en={en} toggle={toggle} />
            <button
              className={`sa-evidence-toggle ${evidence ? "on" : ""}`}
              aria-expanded={evidence}
              aria-label={t("উৎস ও প্রমাণ", "Sources & evidence")}
              onClick={() => {
                setEvidence(!evidence);
                setSide(false);
              }}
            >
              <PanelRight size={17} />
              <span>{t("উৎস ও প্রমাণ", "Evidence")}</span>
            </button>
          </div>
        </header>
        <div
          className="sa-chat-scroll"
          ref={scroll}
          onScroll={() => {
            const el = scroll.current;
            if (el)
              nearBottom.current =
                el.scrollHeight - el.scrollTop - el.clientHeight < 90;
          }}
        >
          <div className="sa-chat-width">
            {messages.length === 0 ? (
              <motion.section
                className="sa-empty"
                initial={reduce ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <div className="sa-empty-bot">
                  <motion.img
                    src="/mascot/wave.webp"
                    alt="সেতু হাত নাড়ছে"
                    animate={
                      reduce ? {} : { y: [0, -7, 0], rotate: [0, -2, 0] }
                    }
                    transition={{ duration: 5, repeat: Infinity }}
                  />
                  <span>
                    <Sparkles size={14} />
                    {t(
                      "আমি সেতু, আপনার পাশে।",
                      "I’m Setu. Right by your side.",
                    )}
                  </span>
                </div>
                <span className="sa-eyebrow">
                  {t(
                    "একটু জানি, একটু এগোই",
                    "A LITTLE CLARITY. A STEP FORWARD.",
                  )}
                </span>
                <h1>
                  {t(
                    "আজ কীভাবে সাহায্য করতে পারি?",
                    "How can I help you today?",
                  )}
                </h1>
                <p>
                  {t(
                    "আপনার নথি নিয়ে প্রশ্ন করুন। একসাথে সহজ করে বুঝে নিই।",
                    "Ask about your documents. Let’s make the next step a little simpler.",
                  )}
                </p>
                <div className="sa-suggestions">
                  {suggestions.map((s, i) => {
                    const Icon = suggestionIcons[i];
                    return (
                      <button key={s.en} onClick={() => send(pick(s, en))}>
                        <Icon size={20} />
                        <span>{pick(s, en)}</span>
                        <ArrowUpRight size={15} />
                      </button>
                    );
                  })}
                </div>
                <small className="sa-empty-note">
                  {t(
                    "শুধু কাল্পনিক নমুনা ব্যবহার করুন · বাস্তব নথি দেবেন না",
                    "Use fictional samples only · don’t share real documents",
                  )}
                </small>
              </motion.section>
            ) : (
              <div
                className="sa-messages"
                aria-label={t("চ্যাট বার্তা", "Chat messages")}
              >
                {messages.map((m, index) =>
                  m.role === "user" ? (
                    <div className="sa-user-message" key={m.id}>
                      <div>{m.text}</div>
                      {m.attachments?.map((f) => (
                        <span key={f} className="sa-message-file">
                          <Paperclip size={12} />
                          {f} · DEMO
                        </span>
                      ))}
                    </div>
                  ) : (
                    <article
                      key={m.id}
                      className={`sa-answer ${selectedMessage?.id === m.id ? "selected" : ""}`}
                      onClick={() => setSelected(m.id)}
                    >
                      <div className="sa-answer-avatar">
                        <img src="/mascot/head.webp" alt="সেতু" />
                      </div>
                      <div className="sa-answer-body">
                        <div className="sa-answer-name">
                          {t("সেতু", "Setu")}
                          <span>
                            {m.mode === "agent" ? "AGENT" : "ASK"} · DEMO
                          </span>
                        </div>
                        {m.status === "thinking" ? (
                          <div className="sa-thinking" role="status">
                            <span>{t("সেতু ভাবছে…", "Setu is thinking…")}</span>
                            <i />
                            <i />
                            <i />
                          </div>
                        ) : m.status === "error" ? (
                          <p className="sa-answer-error">
                            {t(
                              "উত্তর তৈরি হয়নি। আবার চেষ্টা করুন।",
                              "Reply failed. Please regenerate.",
                            )}
                          </p>
                        ) : m.reply ? (
                          <>
                            <div className="sa-markdown">
                              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                {m.status === "streaming" ||
                                m.status === "stopped"
                                  ? pick(m.reply.text, en).slice(
                                      0,
                                      m.shown || 0,
                                    )
                                  : pick(m.reply.text, en)}
                              </ReactMarkdown>
                              {m.status === "streaming" && (
                                <span className="sa-caret" />
                              )}
                            </div>
                            {m.status === "complete" && (
                              <AssistantCards
                                reply={m.reply}
                                en={en}
                                approval={m.approval}
                                onApproval={(value) => {
                                  if (active)
                                    patch(active, m.id, { approval: value });
                                }}
                              />
                            )}
                            {m.status === "stopped" && (
                              <small className="sa-stopped">
                                {t("উত্তর থামানো হয়েছে", "Response stopped")}
                              </small>
                            )}
                          </>
                        ) : (
                          <p className="sa-stopped">
                            {t("উত্তর থামানো হয়েছে", "Response stopped")}
                          </p>
                        )}
                        {m.status !== "thinking" &&
                          m.status !== "streaming" && (
                            <div className="sa-answer-actions">
                              <button
                                aria-label={t("উত্তর কপি করুন", "Copy answer")}
                                onClick={() => void copy(m)}
                              >
                                {copied === m.id ? (
                                  <Check size={14} />
                                ) : (
                                  <Copy size={14} />
                                )}
                              </button>
                              <button
                                aria-label={t(
                                  "উত্তর ভালো লেগেছে",
                                  "Helpful answer",
                                )}
                                aria-pressed={m.vote === "up"}
                                onClick={() =>
                                  active &&
                                  patch(active, m.id, {
                                    vote: m.vote === "up" ? undefined : "up",
                                  })
                                }
                              >
                                <ThumbsUp size={14} />
                              </button>
                              <button
                                aria-label={t(
                                  "উত্তর ভালো লাগেনি",
                                  "Unhelpful answer",
                                )}
                                aria-pressed={m.vote === "down"}
                                onClick={() =>
                                  active &&
                                  patch(active, m.id, {
                                    vote:
                                      m.vote === "down" ? undefined : "down",
                                  })
                                }
                              >
                                <ThumbsDown size={14} />
                              </button>
                              <button
                                aria-label={t(
                                  "আবার উত্তর দিন",
                                  "Regenerate answer",
                                )}
                                disabled={!!generating}
                                onClick={() => regenerate(m.id)}
                              >
                                <RotateCcw size={14} />
                              </button>
                              <button
                                className="sa-inline-evidence"
                                onClick={() => {
                                  setSelected(m.id);
                                  setEvidence(true);
                                  setSide(false);
                                }}
                              >
                                <ShieldCheck size={12} />
                                {t("প্রমাণ দেখুন", "View evidence")}
                              </button>
                            </div>
                          )}
                      </div>
                    </article>
                  ),
                )}
              </div>
            )}
          </div>
        </div>
        <div className="sa-composer-area">
          <div className="sa-chat-width">
            <AnimatePresence>
              {generating && (
                <motion.button
                  className="sa-stop"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  onClick={stop}
                >
                  <Square size={11} />
                  {t("উত্তর থামান", "Stop generating")}
                </motion.button>
              )}
            </AnimatePresence>
            <form
              className="sa-composer"
              onSubmit={(e: FormEvent) => {
                e.preventDefault();
                send();
              }}
            >
              {files.length > 0 && (
                <div className="sa-files">
                  {files.map((f, i) => (
                    <span key={f}>
                      <FileText size={13} />
                      {f}
                      <small>DEMO</small>
                      <button
                        type="button"
                        aria-label={t("ফাইল সরান", "Remove file")}
                        onClick={() =>
                          setFiles((all) => all.filter((_, j) => i !== j))
                        }
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              <textarea
                ref={textarea}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={4000}
                aria-label={t("সেতুকে বার্তা লিখুন", "Message Setu")}
                placeholder={
                  mode === "agent"
                    ? t(
                        "কোন কাজের খসড়া প্রস্তুত করব?",
                        "What should I prepare a draft for?",
                      )
                    : t(
                        "নথি নিয়ে যেকোনো প্রশ্ন করুন…",
                        "Ask anything about your documents…",
                      )
                }
                onKeyDown={(e: KeyboardEvent<HTMLTextAreaElement>) => {
                  if (
                    e.key === "Enter" &&
                    !e.shiftKey &&
                    !e.nativeEvent.isComposing
                  ) {
                    e.preventDefault();
                    send();
                  }
                }}
              />
              <div className="sa-composer-tools">
                <button
                  type="button"
                  className="sa-tool-button"
                  aria-label={t("ডেমো ফাইল সংযুক্ত করুন", "Attach demo file")}
                  onClick={() => {
                    setFiles((all) => [
                      ...all.slice(0, 2),
                      `sample-document-${all.length + 1}.pdf`,
                    ]);
                    setToast(
                      t(
                        "নমুনা ফাইল চিপ যোগ হয়েছে। কোনো আসল ফাইল আপলোড হয়নি।",
                        "Sample file chip added. No real file was uploaded.",
                      ),
                    );
                  }}
                >
                  <Paperclip size={18} />
                </button>
                <button
                  type="button"
                  className="sa-tool-button"
                  aria-label={t("ভয়েস ডেমো", "Voice demo")}
                  onClick={() =>
                    setToast(
                      t(
                        "ভয়েস ইনপুট ডেমো। মাইক্রোফোন চালু করা হয়নি।",
                        "Voice input is a demo. Your microphone was not activated.",
                      ),
                    )
                  }
                >
                  <Mic size={18} />
                </button>
                <div
                  className="sa-mode-toggle"
                  role="group"
                  aria-label={t("সহকারীর মোড", "Assistant mode")}
                >
                  {(["ask", "agent"] as AssistantMode[]).map((v) => (
                    <button
                      key={v}
                      type="button"
                      disabled={!!generating}
                      aria-pressed={mode === v}
                      className={mode === v ? "active" : ""}
                      onClick={() => setMode(v)}
                    >
                      {v === "ask" ? (
                        <Sparkles size={12} />
                      ) : (
                        <WandSparkles size={12} />
                      )}
                      <span>
                        {v === "ask"
                          ? t("জিজ্ঞেস", "Ask")
                          : t("কাজ করো", "Agent")}
                      </span>
                    </button>
                  ))}
                </div>
                <button
                  className="sa-send"
                  type="submit"
                  disabled={!input.trim() || !!generating}
                  aria-label={t("বার্তা পাঠান", "Send message")}
                >
                  <ArrowUp size={19} />
                </button>
              </div>
            </form>
            <div className="sa-composer-hint">
              {t(
                "Enter চাপলে পাঠাবে · Shift + Enter নতুন লাইন",
                "Enter to send · Shift + Enter for a new line",
              )}
              <span>{t("ব্রাউজারেই সংরক্ষিত", "Saved in this browser")}</span>
            </div>
          </div>
        </div>
        <footer className="sa-disclaimer">
          <span>
            {t(
              "সেতু ভুল করতে পারে, চূড়ান্ত সিদ্ধান্ত সংশ্লিষ্ট অফিসের।",
              "Setu can make mistakes. The relevant office makes the final decision.",
            )}
          </span>
          <b>{t("ডেমো উত্তর", "DEMO REPLIES")}</b>
        </footer>
      </main>
      <AnimatePresence>
        {evidence && (
          <motion.aside
            className="sa-evidence"
            initial={reduce ? false : { opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 15 }}
            aria-label={t("উৎস ও প্রমাণ প্যানেল", "Sources and evidence panel")}
          >
            <header>
              <div>
                <ShieldCheck size={17} />
                <h2>{t("উৎস ও প্রমাণ", "Sources & evidence")}</h2>
              </div>
              <button
                className="sa-icon"
                aria-label={t("প্রমাণ বন্ধ করুন", "Close evidence")}
                onClick={() => setEvidence(false)}
              >
                <X size={17} />
              </button>
            </header>
            <div className="sa-evidence-content">
              <span className="sa-evidence-kicker">
                {t("আপনি জানবেন কেন", "UNDERSTAND THE WHY")}
              </span>
              <h3>{t("উত্তরের পেছনের তথ্য", "Behind this answer")}</h3>
              <p>
                {t(
                  "সব তথ্য কাল্পনিক। স্কোরগুলো নমুনা, বাস্তব AI confidence বা পরিচয়ের প্রমাণ নয়।",
                  "All data is fictional. Scores are illustrative, not real AI confidence or identity proof.",
                )}
              </p>
              {evidenceItems.length ? (
                evidenceItems.map((item, i) => (
                  <section key={item.document}>
                    <div className="sa-evidence-doc">
                      <FileText size={17} />
                      <strong>{item.document}</strong>
                      <span>{i + 1}</span>
                    </div>
                    <small>{pick(item.field, en)}</small>
                    <h4>{pick(item.value, en)}</h4>
                    <div className="sa-confidence">
                      <span>{t("নমুনা confidence", "Sample confidence")}</span>
                      <b>{item.confidence}%</b>
                    </div>
                    <div className="sa-confidence-bar">
                      <i style={{ width: item.confidence + "%" }} />
                    </div>
                    <div className="sa-rule">
                      <ShieldCheck size={13} />
                      <p>{pick(item.rule, en)}</p>
                    </div>
                  </section>
                ))
              ) : (
                <div className="sa-evidence-empty">
                  <Search size={25} />
                  <p>
                    {t(
                      "একটি প্রশ্ন করুন বা পুরোনো উত্তর নির্বাচন করুন। প্রযোজ্য হলে ব্যবহৃত নমুনা তথ্য এখানে দেখাব।",
                      "Ask a question or select an answer. Relevant sample fields will appear here.",
                    )}
                  </p>
                </div>
              )}
              <div className="sa-evidence-foot">
                <ShieldCheck size={16} />
                {t(
                  "সরকারি সংযোগ নেই। আসল যাচাই হয়নি।",
                  "No government connection. No real verification.",
                )}
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            className="sa-toast"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            {toast}
            <button
              aria-label="Close notification"
              onClick={() => setToast("")}
            >
              <X size={15} />
            </button>
          </motion.div>
        )}
        {edit && (
          <motion.div
            className="sa-modal-shade"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setEdit(null)}
          >
            <form
              className="sa-history-dialog"
              role="dialog"
              aria-modal="true"
              aria-label={
                edit.kind === "rename"
                  ? t("কথোপকথনের নাম বদলান", "Rename conversation")
                  : t("কথোপকথন মুছুন", "Delete conversation")
              }
              onClick={(e) => e.stopPropagation()}
              onSubmit={(e) => {
                e.preventDefault();
                if (edit.kind === "rename") {
                  if (!edit.value.trim()) return;
                  setChats((all) =>
                    all.map((c) =>
                      c.id === edit.id
                        ? {
                            ...c,
                            title: {
                              bn: edit.value.trim(),
                              en: edit.value.trim(),
                            },
                          }
                        : c,
                    ),
                  );
                } else {
                  if (active === edit.id) newChat();
                  setChats((all) => all.filter((c) => c.id !== edit.id));
                }
                setEdit(null);
              }}
            >
              <h2>
                {edit.kind === "rename"
                  ? t("নামটি বদলে নিন", "Give it a new name")
                  : t("এই কথোপকথন মুছবেন?", "Delete this conversation?")}
              </h2>
              {edit.kind === "rename" ? (
                <input
                  autoFocus
                  aria-label={t("নতুন নাম", "New name")}
                  value={edit.value}
                  maxLength={70}
                  onChange={(e) => setEdit({ ...edit, value: e.target.value })}
                />
              ) : (
                <p>
                  {t(
                    "শুধু এই ব্রাউজারের ইতিহাস থেকে মুছে যাবে।",
                    "This only removes it from this browser’s history.",
                  )}
                </p>
              )}
              <div>
                <button type="button" onClick={() => setEdit(null)}>
                  {t("বাতিল", "Cancel")}
                </button>
                <button type="submit">
                  {edit.kind === "rename"
                    ? t("সংরক্ষণ করুন", "Save")
                    : t("মুছুন", "Delete")}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
