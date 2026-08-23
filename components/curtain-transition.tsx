"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Children, type ReactNode, useEffect, useRef, useState } from "react";

type CurtainTransitionProps = { children: ReactNode; distance?: string };

export function CurtainTransition({ children, distance = "140svh" }: CurtainTransitionProps) {
  const container = useRef<HTMLDivElement>(null);
  const [desktop, setDesktop] = useState(false);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: container, offset: ["start start", "end end"] });
  const incomingY = useTransform(scrollYProgress, [0, 0.12, 0.88, 1], ["100%", "100%", "0%", "0%"]);
  const incomingContentOpacity = useTransform(scrollYProgress, [0, 0.52, 0.8, 1], [0, 0, 1, 1]);
  const incomingContentY = useTransform(scrollYProgress, [0, 0.52, 0.8, 1], [28, 28, 0, 0]);
  const outgoingScale = useTransform(scrollYProgress, [0, 1], [1, 0.985]);
  const outgoingOpacity = useTransform(scrollYProgress, [0, 0.48, 1], [1, 0.94, 0.9]);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const update = () => setDesktop(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const [previous, next] = Children.toArray(children);
  const enabled = desktop && !reducedMotion;

  if (!enabled) return <>{children}</>;

  return <div className="relative overflow-clip" data-curtain-transition ref={container} style={{ height: distance }}><div className="sticky top-0 isolate h-[100svh] overflow-hidden"><motion.div className="absolute inset-0 z-10" style={{ opacity: outgoingOpacity, scale: outgoingScale }}>{previous}</motion.div><motion.div className="absolute inset-0 z-20 origin-bottom bg-[var(--paper)] shadow-[0_-18px_42px_rgba(21,24,20,.18)]" style={{ y: incomingY }}><motion.div className="relative z-30 h-full" style={{ opacity: incomingContentOpacity, y: incomingContentY }}>{next}</motion.div></motion.div></div></div>;
}
