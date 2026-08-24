"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import { socialLinks, type SocialLink } from "../lib/social-links";
import { localePath } from "../lib/locale-routes";
import { trackEvent } from "../lib/analytics";
import { SurfaceImage } from "./surface-image";

type Locale = "en" | "sv";
type Slide = { image: string; alt: Record<Locale, string>; copy: Record<Locale, { eyebrow: string; title: React.ReactNode; text: string; primary: string; secondary: string; filter?: string }> };

const slides: Slide[] = [
  { image: "/images/tile-lobby-hero.webp", alt: { en: "Large-format stone-look porcelain tiles in a premium hotel lobby", sv: "Storformatiga porslinsplattor med stenkänsla i en exklusiv hotellobby" }, copy: { en: { eyebrow: "01 — The Sweden Edit", title: <>Porcelain surfaces for <i>considered architecture.</i></>, text: "Selected formats for interiors, commercial spaces and outdoor environments across Northern Europe.", primary: "Explore surfaces", secondary: "Request a quote" }, sv: { eyebrow: "01 — Sverigeurvalet", title: <>Porslinsytor för <i>genomtänkt arkitektur.</i></>, text: "Utvalda format för interiörer, kommersiella miljöer och utomhusprojekt i norra Europa.", primary: "Utforska ytor", secondary: "Begär offert" } } },
  { image: "/images/architectural-lobby-porcelain.webp", alt: { en: "Large-format porcelain surfaces in a refined architectural interior", sv: "Storformatiga porslinsytor i en förfinad arkitektonisk interiör" }, copy: { en: { eyebrow: "02 — Architectural surfaces", title: <>Large formats, <i>quietly exact.</i></>, text: "Material direction for hospitality, commercial interiors and specification-led projects.", primary: "Explore surfaces", secondary: "Request a quote" }, sv: { eyebrow: "02 — Arkitektoniska ytor", title: <>Storformat, <i>exakt i det tysta.</i></>, text: "Materialriktning för hotell, kommersiella interiörer och specifikationsdrivna projekt.", primary: "Utforska ytor", secondary: "Begär offert" } } },
  { image: "/images/application-outdoor.webp", alt: { en: "Structured porcelain tiles across a considered outdoor architectural setting", sv: "Strukturerade porslinsplattor i en genomtänkt utomhusmiljö" }, copy: { en: { eyebrow: "03 — Outdoor & commercial", title: <>Structured porcelain for <i>enduring edges.</i></>, text: "A concise range for exterior spaces and professional environments with higher use.", primary: "Explore outdoor", secondary: "Request a quote", filter: "category=outdoor" }, sv: { eyebrow: "03 — Utomhus & kommersiellt", title: <>Strukturerat porslin för <i>hållbara övergångar.</i></>, text: "Ett koncentrerat urval för yttre miljöer och professionella rum med högre användning.", primary: "Utforska utomhus", secondary: "Begär offert", filter: "category=outdoor" } } },
];

export function HomeHero({ locale }: { locale: Locale }) {
  const reducedMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const slide = slides[active], content = slide.copy[locale];
  const productsPath = localePath(locale, "/products"), quotePath = localePath(locale, "/request-quote");
  const changeSlide = (direction: -1 | 1) => setActive((current) => (current + direction + slides.length) % slides.length);
  const primaryHref = `${productsPath}${content.filter ? `?${content.filter}` : ""}`;
  const transition = reducedMotion ? { duration: 0 } : { duration: .62, ease: [0.22, 1, 0.36, 1] as const };

  return <section aria-label="TileCo highlights" aria-roledescription="carousel" className="relative flex min-h-[100svh] overflow-hidden bg-[#1f2a23] text-[#f7f5ef]" data-header-tone="dark">
    <AnimatePresence initial={false} mode="wait"><motion.div animate={{ opacity: 1 }} className="absolute inset-0" exit={{ opacity: 0 }} initial={{ opacity: 0 }} key={slide.image} transition={transition}><SurfaceImage alt={slide.alt[locale]} className="object-cover" priority={active === 0} sizes="100vw" src={slide.image}/></motion.div></AnimatePresence>
    <div className="absolute inset-0 bg-gradient-to-r from-[#142019]/82 via-[#1b2920]/45 to-[#142019]/12"/>
    <div aria-hidden="true" className="pointer-events-none absolute inset-[clamp(1.25rem,1.6vw,1.75rem)] hidden border border-[#f7f3e9]/22 xl:block"/>
    <SocialRail/>
    <div className="container relative z-10 flex min-h-[100svh] w-full items-center pb-24 pt-28 sm:pb-28 lg:pl-[clamp(2rem,10vw,10rem)]"><AnimatePresence initial={false} mode="wait"><motion.div animate={{ opacity: 1, y: 0 }} className="max-w-3xl" exit={{ opacity: 0, y: reducedMotion ? 0 : -10 }} initial={{ opacity: 0, y: reducedMotion ? 0 : 10 }} key={active} transition={transition}><p className="eyebrow mb-6 text-white/75">{content.eyebrow}</p><h1 className="display max-w-4xl text-[clamp(3.4rem,6.2vw,7.2rem)] leading-[.89]">{content.title}</h1><div className="mt-8 flex max-w-xl flex-col gap-7"><p className="max-w-md text-base leading-7 text-white/86">{content.text}</p><div className="flex flex-wrap gap-3"><Link className="button bg-[#f7f3e9] text-[#142019] hover:bg-white" href={primaryHref}>{content.primary}<span aria-hidden="true" className="arrow">↗</span></Link><Link className="button border border-white/55 text-white hover:border-white" href={quotePath} onClick={() => trackEvent("quote_started", { locale, page: window.location.pathname, cta_location: "hero" })}>{content.secondary}<span aria-hidden="true" className="arrow">↗</span></Link></div></div></motion.div></AnimatePresence></div>
    <div className="absolute inset-x-0 bottom-7 z-20 flex items-center justify-center gap-3 sm:bottom-9"><p aria-live="polite" className="mr-2 text-[.67rem] font-bold tracking-[.14em] text-white/72">{String(active + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}</p><button aria-label="Previous highlight" className="grid size-12 place-items-center border border-white/38 bg-[#142019]/30 text-xl text-[#f7f3e9] transition-opacity hover:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white" onClick={() => changeSlide(-1)} type="button"><span aria-hidden="true">←</span></button><button aria-label="Next highlight" className="grid size-12 place-items-center border border-white/38 bg-[#142019]/30 text-xl text-[#f7f3e9] transition-opacity hover:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white" onClick={() => changeSlide(1)} type="button"><span aria-hidden="true">→</span></button></div>
  </section>;
}

function SocialRail() {
  return <aside aria-label="TileCo social profiles" className="absolute bottom-28 left-[clamp(1.5rem,3vw,3.5rem)] z-20 hidden xl:block"><ul className="flex flex-col gap-4">{socialLinks.map((link) => <li key={link.label}><span aria-label={`${link.label} profile coming soon`} className="grid size-8 place-items-center text-white/62 transition-opacity hover:opacity-100"><SocialIcon label={link.label}/></span></li>)}</ul></aside>;
}

function SocialIcon({ label }: Pick<SocialLink, "label">) {
  if (label === "Instagram") return <svg aria-hidden="true" className="size-[17px]" fill="none" viewBox="0 0 24 24"><rect height="15" rx="4" stroke="currentColor" strokeWidth="1.5" width="15" x="4.5" y="4.5"/><circle cx="12" cy="12" r="3.5" stroke="currentColor" strokeWidth="1.5"/><circle cx="17.2" cy="6.9" fill="currentColor" r=".9"/></svg>;
  if (label === "LinkedIn") return <svg aria-hidden="true" className="size-[17px]" fill="none" viewBox="0 0 24 24"><rect height="15" rx="1.5" stroke="currentColor" strokeWidth="1.5" width="15" x="4.5" y="4.5"/><path d="M8.5 10v5.5M8.5 8v.1M12 15.5v-3c0-1.7 3.5-1.8 3.5 0v3" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5"/></svg>;
  return <svg aria-hidden="true" className="size-[17px]" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="7.5" stroke="currentColor" strokeWidth="1.5"/><path d="M13.6 8.5h-1.4c-1 0-1.3.6-1.3 1.4v1.1h2.7l-.3 2.2h-2.4v4" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"/></svg>;
}
