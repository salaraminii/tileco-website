"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ComponentProps, MouseEvent } from "react";
import { localePath } from "../lib/locale-routes";

type Locale = "en" | "sv";

export function scrollToHomeSection(id: string, behavior: ScrollBehavior = "smooth") {
  const target = document.getElementById(id);
  if (!target) return;

  const curtain = target.closest<HTMLElement>("[data-curtain-transition]");
  const progress = Number(target.dataset.curtainProgress ?? 0);

  if (curtain && progress > 0) {
    const top = curtain.getBoundingClientRect().top + window.scrollY + curtain.offsetHeight * progress;
    window.scrollTo({ behavior, top });
    return;
  }

  target.scrollIntoView({ behavior, block: "start" });
}

type HomeSectionLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  locale: Locale;
  section: string;
  onNavigate?: () => void;
};

export function HomeSectionLink({ locale, section, onClick, onNavigate, ...props }: HomeSectionLinkProps) {
  const pathname = usePathname();
  const router = useRouter();
  const homePath = localePath(locale);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    onNavigate?.();
    event.preventDefault();

    if (pathname === homePath || pathname === `${homePath}/`) {
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.setTimeout(() => {
        scrollToHomeSection(section, reducedMotion ? "auto" : "smooth");
        const url = new URL(window.location.href);
        url.hash = section;
        window.history.pushState({}, "", url);
      }, onNavigate ? 40 : 0);
      return;
    }

    router.push(`${homePath}#${section}`);
  };

  return <Link {...props} href={`${homePath}#${section}`} onClick={handleClick} />;
}
