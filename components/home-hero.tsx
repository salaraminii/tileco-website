"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import { localePath } from "../lib/locale-routes";
import { SurfaceImage } from "./surface-image";

type Locale = "en" | "sv";
type Slide = { image: string; alt: Record<Locale, string>; copy: Record<Locale, { title: React.ReactNode; text: string }> };

const slides: Slide[] = [
  { image: "/images/tile-lobby-hero.webp", alt: { en: "Large-format stone-look porcelain tiles in a premium hotel lobby", sv: "Storformatiga porslinsplattor med stenkänsla i en exklusiv hotellobby" }, copy: { en: { title: <>Premium Porcelain & Ceramic Surfaces<br/>for <i>Scandinavian Projects</i></>, text: "Direct sourcing and reliable supply for architects, contractors and distributors across Sweden and Northern Europe." }, sv: { title: <>Premiumytor i porslin och keramik<br/>för <i>skandinaviska projekt</i></>, text: "Direkt sourcing och tillförlitlig leverans för arkitekter, entreprenörer och distributörer i Sverige och norra Europa." } } },
  { image: "/images/architectural-lobby-porcelain.webp", alt: { en: "Large-format porcelain surfaces in a refined architectural interior", sv: "Storformatiga porslinsytor i en förfinad arkitektonisk interiör" }, copy: { en: { title: <>Large formats, <i>quietly exact.</i></>, text: "Material direction for hospitality, commercial interiors and specification-led projects." }, sv: { title: <>Storformat, <i>exakt i det tysta.</i></>, text: "Materialriktning för hotell, kommersiella interiörer och specifikationsdrivna projekt." } } },
  { image: "/images/application-outdoor.webp", alt: { en: "Structured porcelain tiles across a considered outdoor architectural setting", sv: "Strukturerade porslinsplattor i en genomtänkt utomhusmiljö" }, copy: { en: { title: <>Structured porcelain for <i>enduring edges.</i></>, text: "A concise range for exterior spaces and professional environments with higher use." }, sv: { title: <>Strukturerat porslin för <i>hållbara övergångar.</i></>, text: "Ett koncentrerat urval för yttre miljöer och professionella rum med högre användning." } } },
];

export function HomeHero({ locale }: { locale: Locale }) {
  const reducedMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const slide = slides[active], content = slide.copy[locale];
  const changeSlide = (direction: -1 | 1) => setActive((current) => (current + direction + slides.length) % slides.length);
  const transition = reducedMotion ? { duration: 0 } : { duration: .62, ease: [0.22, 1, 0.36, 1] as const };

  return <section aria-label="TileCo highlights" aria-roledescription="carousel" className="relative flex min-h-[100svh] overflow-hidden bg-[#1f2a23] text-[#f7f5ef]" data-header-tone="dark">
    <AnimatePresence initial={false} mode="wait"><motion.div animate={{ opacity: 1 }} className="absolute inset-0" exit={{ opacity: 0 }} initial={{ opacity: 0 }} key={slide.image} transition={transition}><SurfaceImage alt={slide.alt[locale]} className="object-cover" priority={active === 0} sizes="100vw" src={slide.image}/></motion.div></AnimatePresence>
    <div className="absolute inset-0 bg-gradient-to-r from-[#142019]/82 via-[#1b2920]/45 to-[#142019]/12"/>
    <div aria-hidden="true" className="pointer-events-none absolute inset-[clamp(1.25rem,1.6vw,1.75rem)] hidden border border-[#f7f3e9]/22 xl:block"/>
    <div className="container relative z-10 flex min-h-[100svh] w-full items-center pb-24 pt-28 sm:pb-28 lg:pl-[clamp(2rem,10vw,10rem)]"><AnimatePresence initial={false} mode="wait"><motion.div animate={{ opacity: 1, y: 0 }} className="max-w-4xl" exit={{ opacity: 0, y: reducedMotion ? 0 : -10 }} initial={{ opacity: 0, y: reducedMotion ? 0 : 10 }} key={active} transition={transition}><h1 className="display max-w-5xl text-[clamp(3.4rem,6.2vw,7.2rem)] leading-[.89]">{content.title}</h1><p className="mt-8 max-w-md text-base leading-7 text-white/86">{content.text}</p><div className="mt-9 flex flex-wrap gap-3"><Link className="button bg-[#f7f5ef] text-[#1f2a23] hover:bg-white" href={localePath(locale, "/collections")}>{locale === "en" ? "Explore Collections" : "Utforska kollektioner"}<span aria-hidden="true" className="arrow">↗</span></Link><Link className="button button-light" href={localePath(locale, "/request-quote")}>{locale === "en" ? "Request Pricing" : "Begär pris"}<span aria-hidden="true" className="arrow">↗</span></Link></div><Link className="mt-4 inline-flex min-h-10 items-center text-[.68rem] font-bold uppercase tracking-[.12em] text-white/80 underline underline-offset-6 transition-opacity hover:text-white" href={localePath(locale, "/guides")}>{locale === "en" ? "Explore Guides" : "Utforska guider"} <span aria-hidden="true" className="ml-2">↗</span></Link></motion.div></AnimatePresence></div>
    <div className="absolute inset-x-0 bottom-7 z-20 flex items-center justify-center gap-3 sm:bottom-9"><button aria-label="Previous highlight" className="grid size-12 place-items-center border border-white/38 bg-[#142019]/30 text-xl text-[#f7f3e9] transition-opacity hover:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white" onClick={() => changeSlide(-1)} type="button"><span aria-hidden="true">←</span></button><button aria-label="Next highlight" className="grid size-12 place-items-center border border-white/38 bg-[#142019]/30 text-xl text-[#f7f3e9] transition-opacity hover:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white" onClick={() => changeSlide(1)} type="button"><span aria-hidden="true">→</span></button></div>
  </section>;
}
