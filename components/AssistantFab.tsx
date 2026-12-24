"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { X, ArrowUpRight } from "lucide-react";
import { getSession } from "../lib/demo-auth";
import { useLanguage } from "./DemoUI";
export function AssistantFab() {
  const path = usePathname(),
    router = useRouter(),
    reduce = useReducedMotion();
  const { en } = useLanguage();
  const [visible, setVisible] = useState(false),
    [hint, setHint] = useState(false),
    [key, setKey] = useState(""),
    [leaving, setLeaving] = useState(false);
  useEffect(() => {
    setLeaving(false);
    const check = () => {
      const session = getSession();
      setVisible(!!session);
      if (session) {
        const k = `nothisetu:assistant:hint:${session.type}:${session.id}`;
        setKey(k);
        try {
          setHint(localStorage.getItem(k) !== "dismissed");
        } catch {
          setHint(true);
        }
      }
    };
    check();
    window.addEventListener("storage", check);
    const timer = setInterval(check, 30000);
    return () => {
      clearInterval(timer);
      window.removeEventListener("storage", check);
    };
  }, [path]);
  const dismiss = () => {
    setHint(false);
    try {
      localStorage.setItem(key, "dismissed");
    } catch {}
  };
  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(
      () => router.push("/dashboard/assistant"),
      reduce ? 0 : 170,
    );
    return () => clearTimeout(timer);
  }, [leaving, router, reduce]);
  if (!visible || path.startsWith("/dashboard/assistant")) return null;
  return (
    <motion.div
      className="sa-fab-wrap"
      animate={leaving ? { opacity: 0, y: 12 } : { opacity: 1, y: 0 }}
    >
      <AnimatePresence>
        {hint && (
          <motion.div
            className="sa-fab-hint"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
          >
            <button
              onClick={dismiss}
              aria-label={
                en ? "Dismiss assistant tip" : "সহকারীর টিপ বন্ধ করুন"
              }
            >
              <X size={13} />
            </button>
            <span>
              {en
                ? "A question on your mind? Ask me."
                : "কিছু জানতে চাও? আমাকে জিজ্ঞেস করো"}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.button
        className="sa-fab"
        aria-label={en ? "Open Setu AI assistant" : "সেতু AI সহকারী খুলুন"}
        onClick={() => {
          dismiss();
          setLeaving(true);
        }}
        whileTap={{ scale: 0.94 }}
      >
        <motion.img
          src="/mascot/head.webp"
          alt=""
          animate={reduce ? {} : { y: [0, -3, 0] }}
          transition={{ duration: 3.5, repeat: Infinity }}
        />
        <span>
          <ArrowUpRight size={11} />
        </span>
      </motion.button>
    </motion.div>
  );
}
