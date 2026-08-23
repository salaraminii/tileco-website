"use client";

import { useEffect, useState } from "react";

export function BackToTop() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    let frame = 0;
    const updateVisibility = () => {
      frame = 0;
      setIsVisible((visible) => {
        const next = window.scrollY > 480;
        return visible === next ? visible : next;
      });
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(updateVisibility);
    };

    updateVisibility();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const scrollToTop = () => {
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    window.scrollTo({ top: 0, behavior });
  };

  return <button aria-label="Back to top" className={`group fixed bottom-6 right-6 z-[70] grid size-10 cursor-pointer place-items-center rounded-full bg-[#20231f]/92 text-[#f7f5ef] shadow-[0_8px_20px_rgba(20,27,22,.24)] backdrop-blur-sm transition-[opacity,transform,background-color] duration-250 hover:bg-[#34483b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#69796b] md:bottom-7 md:right-7 md:size-11 ${isVisible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0"}`} onClick={scrollToTop} type="button"><span aria-hidden="true" className="text-[1.3rem] font-light leading-none transition-transform duration-250 group-hover:-translate-y-0.5">↑</span></button>;
}
