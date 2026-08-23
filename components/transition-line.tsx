"use client";

import { motion, useReducedMotion } from "framer-motion";

export function TransitionLine({ tone = "light" }: { tone?: "light" | "dark" }) {
  const reduced = useReducedMotion();
  const color = tone === "dark" ? "bg-[#f4f0e7]/55" : "bg-[#203128]/28";
  return <div aria-hidden="true" className={`relative h-32 overflow-hidden md:h-44 ${tone === "dark" ? "bg-[#294036]" : "bg-[linear-gradient(180deg,#f5f1e8,#ece9df)]"}`}><motion.span animate={reduced ? { opacity: 1, scaleY: 1 } : undefined} className={`absolute left-1/2 top-0 h-[78%] w-px origin-top -translate-x-1/2 ${color}`} initial={reduced ? false : { opacity: 0, scaleY: 0 }} transition={{ duration: .9, ease: [0.22, 1, 0.36, 1] }} viewport={{ amount: .6, once: true }} whileInView={reduced ? undefined : { opacity: 1, scaleY: 1 }}/></div>;
}
