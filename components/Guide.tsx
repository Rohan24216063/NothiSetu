"use client";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { X } from "lucide-react";

export type Pose = "wave" | "point" | "inspect" | "family" | "chat" | "shield" | "thumbs";

export function Guide({
  pose,
  text,
  side = "left",
  size = 150,
  className = "",
  priority = false,
}: {
  pose: Pose;
  text: string;
  side?: "left" | "right";
  size?: number;
  className?: string;
  priority?: boolean;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={`guide guide-${side} ${className}`}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <motion.div
        className="guide-bot"
        style={{ width: size }}
        animate={reduce ? undefined : { y: [0, -10, 0] }}
        transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
      >
        <Image
          src={`/mascot/${pose}.webp`}
          alt="সেতু রোবট"
          width={516}
          height={640}
          priority={priority}
          sizes={`${size}px`}
          style={{ width: "100%", height: "auto" }}
        />
        <span className="guide-shadow" />
      </motion.div>
      <motion.p
        className="guide-bubble"
        initial={{ opacity: 0, scale: 0.85 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.35, type: "spring", stiffness: 220, damping: 18 }}
      >
        {text}
      </motion.p>
    </motion.div>
  );
}

const tips = [
  "টিপ: নথির ছবি তুললেই আমি তথ্য পড়ে নেব।",
  "টিপ: আবেদনের আগে অমিল দেখে নিন, সময় বাঁচবে।",
  "টিপ: আপনার সম্মতি ছাড়া কেউ তথ্য দেখতে পারবে না।",
];

export function StickyGuide() {
  const [show, setShow] = useState(false);
  const [open, setOpen] = useState(true);
  const [i, setI] = useState(0);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 700);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const id = setInterval(() => setI((n) => (n + 1) % tips.length), 7000);
    return () => {
      window.removeEventListener("scroll", onScroll);
      clearInterval(id);
    };
  }, []);
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="sticky-guide"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
        >
          {open && (
            <div className="sticky-bubble">
              <AnimatePresence mode="wait">
                <motion.span key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  {tips[i]}
                </motion.span>
              </AnimatePresence>
              <button aria-label="বন্ধ করুন" onClick={() => setOpen(false)}>
                <X size={12} />
              </button>
            </div>
          )}
          <button className="sticky-bot" aria-label="সেতুর টিপ দেখুন" onClick={() => setOpen((o) => !o)}>
            <Image src="/mascot/wave.webp" alt="" width={516} height={640} sizes="64px" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
