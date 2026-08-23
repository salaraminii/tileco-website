"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { HomeSectionLink } from "./home-section-link";
import { LocaleLink } from "./locale-link";
import { SurfaceImage } from "./surface-image";

type Locale = "en" | "sv";

const copy = {
  en: { home: "Home", products: "Products", applications: "Applications", collections: "Collections", about: "About", buyers: "For buyers", contact: "Contact", quote: "Request a quote", open: "Open navigation", close: "Close navigation", menu: "Main navigation", note: "Porcelain & ceramic surfaces for professional buyers." },
  sv: { home: "Hem", products: "Produkter", applications: "Användningsområden", collections: "Kollektioner", about: "Om oss", buyers: "För inköpare", contact: "Kontakt", quote: "Begär offert", open: "Öppna navigation", close: "Stäng navigation", menu: "Huvudnavigation", note: "Porslins- och keramikytor för professionella köpare." },
};

const ease = [0.76, 0, 0.24, 1] as const;

export function Header({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const other = locale === "en" ? "sv" : "en";
  const pathname = usePathname();
  const isHomepage = pathname === `/${locale}` || pathname === `/${locale}/`;
  const [isOpen, setIsOpen] = useState(false);
  const [isDarkSurface, setIsDarkSurface] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLElement>(null);
  const openedRef = useRef(false);

  useEffect(() => {
    let frame = 0;
    const update = () => { frame = 0; const scene = document.elementFromPoint(window.innerWidth / 2, 48)?.closest<HTMLElement>("[data-header-tone]"); setIsDarkSurface(isHomepage && (window.scrollY < window.innerHeight || scene?.dataset.headerTone === "dark")); };
    const onScroll = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    update(); window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); if (frame) window.cancelAnimationFrame(frame); };
  }, [isHomepage]);

  useEffect(() => { const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setIsOpen(false); }; window.addEventListener("keydown", closeOnEscape); return () => window.removeEventListener("keydown", closeOnEscape); }, []);
  useEffect(() => {
    if (!isOpen) { if (openedRef.current) buttonRef.current?.focus(); return; }
    openedRef.current = true;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    menuRef.current?.querySelector<HTMLElement>("a[href]")?.focus();
    return () => { document.body.style.overflow = originalOverflow; };
  }, [isOpen]);

  const productSlug = pathname?.match(/^\/(?:en|sv)\/products\/([^/]+)$/)?.[1];
  const quoteHref = `/${locale}/request-quote${productSlug ? `?product=${encodeURIComponent(productSlug)}` : ""}`;
  const navItems = [[t.home, "home"], [t.products, "collections"], [t.applications, "applications"], [t.collections, "collections"], [t.buyers, "buyers"], [t.about, "about"], [t.contact, "contact"]] as const;
  const closeMenu = () => setIsOpen(false);
  const trapFocus = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key !== "Tab") return;
    const focusable = Array.from(menuRef.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []);
    if (!focusable.length) return;
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  };

  const closedTone = isDarkSurface ? "text-[#f2efe7] drop-shadow-[0_1px_10px_rgba(0,0,0,.65)]" : "bg-[#f2efe7]/90 text-[#1c211d] shadow-sm backdrop-blur-md";
  const brandTone = isOpen ? "text-[#1c211d] lg:text-[#f2efe7]" : closedTone;
  const actionTone = isOpen ? "text-[#1c211d]" : closedTone;
  return <>
    <header className="pointer-events-none fixed inset-x-0 top-0 z-[110] h-0"><Link className={`pointer-events-auto fixed left-[clamp(1.25rem,2.4vw,3rem)] top-[clamp(1.125rem,2vw,2.25rem)] px-1 py-2 text-[1.3rem] font-semibold tracking-[-.07em] transition-colors duration-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-6 ${brandTone}`} href={`/${locale}`} style={{ color: isOpen ? undefined : isDarkSurface ? "#f2efe7" : undefined }}><span>TileCo</span></Link><div className={`pointer-events-auto fixed right-[clamp(1.25rem,2.4vw,3rem)] top-[clamp(1.125rem,2vw,2.25rem)] flex items-center gap-5 px-1 py-2 transition-colors duration-500 sm:gap-7 ${actionTone}`}><LocaleLink className="hidden text-[.72rem] font-bold tracking-[.1em] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-5 sm:block" locale={other}>{other.toUpperCase()}</LocaleLink><Link className="hidden text-[.7rem] font-bold uppercase tracking-[.1em] underline decoration-current/50 underline-offset-6 transition-opacity hover:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-5 md:block" href={quoteHref}>{t.quote}</Link><button aria-controls="site-navigation" aria-expanded={isOpen} aria-label={isOpen ? t.close : t.open} className="relative grid h-12 w-12 place-items-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4" onClick={() => setIsOpen((open) => !open)} ref={buttonRef} type="button"><span aria-hidden="true" className={`absolute h-px w-[30px] bg-current transition-transform duration-700 [transition-timing-function:cubic-bezier(.76,0,.24,1)] ${isOpen ? "translate-y-0 rotate-45" : "-translate-y-[8px]"}`} /><span aria-hidden="true" className={`absolute h-px w-[30px] bg-current transition-opacity duration-500 ${isOpen ? "opacity-0" : "opacity-100"}`} /><span aria-hidden="true" className={`absolute h-px w-[30px] bg-current transition-transform duration-700 [transition-timing-function:cubic-bezier(.76,0,.24,1)] ${isOpen ? "translate-y-0 -rotate-45" : "translate-y-[8px]"}`} /></button></div></header>
    <AnimatePresence>{isOpen && <motion.nav animate={{ opacity: 1 }} aria-label={t.menu} aria-modal="true" className="fixed inset-0 z-[80] overflow-hidden" exit={{ opacity: 0 }} id="site-navigation" initial={{ opacity: 0 }} onKeyDown={trapFocus} ref={menuRef} role="dialog" transition={{ duration: 0.25 }}><div className="absolute inset-0 z-0 hidden bg-[#1c211d] lg:block"><SurfaceImage alt="" aria-hidden className="object-cover opacity-45" sizes="46vw" src="/images/tile-lobby-hero.png" /><div className="absolute inset-0 bg-gradient-to-r from-[#1f2a23]/88 via-[#34483b]/72 to-[#69796b]/35" /></div><motion.div animate={{ x: 0 }} className="surface-light relative z-10 ml-auto flex min-h-[100dvh] w-full flex-col px-[clamp(1.25rem,5vw,7rem)] pb-10 pt-29 text-[#1c211d] lg:w-[54vw] lg:pt-34" exit={{ x: "100%" }} initial={{ x: "100%" }} transition={{ duration: 0.82, ease }}><div className="flex flex-1 flex-col justify-between"><div><p className="eyebrow mb-8 text-[#667263]">TileCo</p><div className="border-t border-[#1c211d]/18">{navItems.map(([label, section], index) => { const active = section === "home" && pathname === `/${locale}`; const className = `group flex items-center justify-between py-4 text-[1.7rem] leading-none tracking-[-.045em] transition-colors hover:text-[#667263] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 sm:text-3xl ${active ? "text-[#667263]" : ""}`; const arrow = <span aria-hidden="true" className="text-base opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100">↗</span>; return <motion.div animate={{ opacity: 1, x: 0 }} className="border-b border-[#1c211d]/18" initial={{ opacity: 0, x: 16 }} key={label} transition={{ delay: 0.14 + index * 0.05, duration: 0.45, ease }}>{section === "home" ? <Link aria-current={active ? "page" : undefined} className={className} href={`/${locale}`} onClick={closeMenu}>{label}{arrow}</Link> : <HomeSectionLink className={className} locale={locale} onNavigate={closeMenu} section={section}>{label}{arrow}</HomeSectionLink>}</motion.div>; })}</div></div><motion.div animate={{ opacity: 1 }} className="mt-10 border-t border-[#1c211d]/18 pt-7" initial={{ opacity: 0 }} transition={{ delay: 0.45, duration: 0.45 }}><p className="max-w-xs text-sm leading-6 text-[#455047]">{t.note}</p><div className="mt-8 flex flex-wrap items-center gap-6"><LocaleLink className="text-sm font-bold uppercase tracking-[.12em] underline underline-offset-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-5" locale={other} onClick={closeMenu}>{other.toUpperCase()}</LocaleLink><Link className="button button-dark" href={quoteHref} onClick={closeMenu}>{t.quote}<span className="arrow">↗</span></Link></div></motion.div></div></motion.div></motion.nav>}</AnimatePresence>
  </>;
}
