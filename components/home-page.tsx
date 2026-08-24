"use client";

import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef } from "react";
import { AboutSection } from "./about-section";
import { ApplicationsSection } from "./applications-section";
import { BuyersSection, ProcurementSection } from "./buyers-section";
import { ContactSection } from "./contact-section";
import { ContactTeamSection } from "./contact-team-section";
import { CurtainTransition } from "./curtain-transition";
import { scrollToHomeSection } from "./home-section-link";
import { HomeHero } from "./home-hero";
import { SurfaceImage } from "./surface-image";
import { TransitionLine } from "./transition-line";
import { SwedenEditSection } from "./sweden-edit-section";
import { QuickProductDiscovery } from "./quick-product-discovery";
import { ShopByLook } from "./shop-by-look";

type Locale = "en" | "sv";
const copy = {
  en: { featuredLabel: "05 — Featured porcelain", featured: "Large format. Quietly exact.", featuredText: "A considered porcelain palette for hospitality and commercial interiors — from textured walls to high-performance floors.", allProducts: "View all products", inspirationLabel: "07 — Architectural inspiration", inspiration: "Surfaces that extend beyond the room.", processLabel: "08 — Purchasing process", process: "A direct, considered way to buy.", steps: [["01", "Brief", "Share your market, project or showroom requirements."], ["02", "Specify", "Choose the right collection and technical data."], ["03", "Sample / confirm", "Review samples, quantities and delivery details."], ["04", "Deliver", "Coordinate production, container planning and delivery."]] },
  sv: { featuredLabel: "05 — Utvalt porslin", featured: "Storformat. Exakt i det tysta.", featuredText: "En genomtänkt porslinspalett för hotell och kommersiella interiörer — från texturerade väggar till högpresterande golv.", allProducts: "Visa alla produkter", inspirationLabel: "07 — Arkitektonisk inspiration", inspiration: "Ytor som fortsätter bortom rummet.", processLabel: "08 — Inköpsprocess", process: "Ett direkt och genomtänkt sätt att köpa.", steps: [["01", "Underlag", "Dela krav för marknad, projekt eller showroom."], ["02", "Specificera", "Välj rätt serie och teknisk dokumentation."], ["03", "Prov / bekräfta", "Granska prover, mängder och leveransdetaljer."], ["04", "Leverera", "Samordna produktion, containerplanering och leverans."]] },
} as const;
const imageAlt = { en: { hospitality: "Textured ceramic walls and porcelain floor tiles in a hospitality interior", inspiration: "Large-format stone-look porcelain in a premium hotel lobby" }, sv: { hospitality: "Texturerade keramikväggar och porslinsgolv i en hotellmiljö", inspiration: "Storformatsporslin med stenkänsla i en exklusiv hotellobby" } };

export function HomePage({ locale }: { locale: Locale }) {
  const t = copy[locale], alt = imageAlt[locale];
  useEffect(() => { const go = () => { const id = location.hash.slice(1); if (id) window.setTimeout(() => scrollToHomeSection(id, matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"), 40); }; go(); addEventListener("hashchange", go); return () => removeEventListener("hashchange", go); }, []);
  return <>
    <HomeHero locale={locale}/>
    <QuickProductDiscovery locale={locale}/>
    <SwedenEditSection locale={locale}/>
    <ShopByLook locale={locale}/>
    <ApplicationsSection locale={locale}/>
    <TransitionLine />
    <AboutSection locale={locale}/>
    <TransitionLine />
    <CurtainTransition distance="150svh"><FeaturedPorcelain alt={alt.hospitality} allProducts={t.allProducts} featured={t.featured} label={t.featuredLabel} locale={locale} text={t.featuredText}/><BuyersSection locale={locale}/></CurtainTransition>
    <ProcurementSection locale={locale}/>
    <section className="py-20 md:py-28"><div className="mx-auto w-[88vw] max-w-[1500px]"><div className="relative aspect-[4/5] min-h-[500px] overflow-hidden md:aspect-video md:min-h-0"><SurfaceImage alt={alt.inspiration} className="object-cover object-center" sizes="100vw" src="/images/architectural-lobby-porcelain.webp"/><div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#11150f]/78 via-[#11150f]/24 to-transparent px-7 pb-8 pt-35 text-white md:px-12 md:pb-12"><p className="eyebrow text-white/70">{t.inspirationLabel}</p><h2 className="display mt-4 max-w-2xl text-5xl leading-[.93] sm:text-6xl">{t.inspiration}</h2></div></div></div></section><section className="py-16 md:py-[clamp(5rem,7vw,7rem)]"><div className="container grid gap-10 md:grid-cols-[.62fr_1.38fr]"><p className="eyebrow pt-3 text-[#76776f]">{t.processLabel}</p><div><h2 className="display max-w-3xl text-5xl leading-[.94] sm:text-6xl">{t.process}</h2><div className="mt-14 grid gap-9 border-t border-[#202420]/20 pt-7 md:grid-cols-4">{t.steps.map(([number, title, description]) => <div key={number}><p className="eyebrow text-[#667263]">{number}</p><h3 className="display mt-4 text-3xl">{title}</h3><p className="mt-3 text-sm leading-6 text-[#5f625c]">{description}</p></div>)}</div></div></div></section>
    <TransitionLine />
    <ContactSection id="contact" locale={locale}/>
    <ContactTeamSection locale={locale}/>
  </>;
}

function FeaturedPorcelain({ alt, allProducts, featured, label, locale, text }: { alt: string; allProducts: string; featured: string; label: string; locale: Locale; text: string }) { const section = useRef<HTMLElement>(null); const reduced = useReducedMotion(); const { scrollYProgress } = useScroll({ target: section, offset: ["start end", "end start"] }); const imageY = useTransform(scrollYProgress, [0, 1], [32, -8]); const imageScale = useTransform(scrollYProgress, [0, 1], [1.02, 1]); const textY = useTransform(scrollYProgress, [0, 1], [20, 0]); const textOpacity = useTransform(scrollYProgress, [0, .45], [.35, 1]); return <section className="surface-light py-24 md:py-30" id="products-featured" ref={section}><div className="container grid gap-12 lg:grid-cols-[.88fr_1.12fr] lg:items-center"><motion.div className="relative aspect-[.9] overflow-hidden bg-[#d8d3c6]" style={reduced ? undefined : { scale: imageScale, y: imageY }}><SurfaceImage alt={alt} className="object-cover" sizes="(max-width: 1023px) 100vw, 44vw" src="/images/application-hospitality.webp"/></motion.div><motion.div className="lg:pl-12" style={reduced ? undefined : { opacity: textOpacity, y: textY }}><p className="eyebrow mb-5 text-[#69796b]">{label}</p><h2 className="display text-5xl leading-[.94] sm:text-6xl">{featured}</h2><p className="mt-7 max-w-md text-lg leading-8 text-[#585b55]">{text}</p><Link className="mt-9 inline-block text-[.72rem] font-bold uppercase tracking-[.12em] underline underline-offset-7" href={locale === "sv" ? "/sv/products" : "/products"}>{allProducts} ↗</Link></motion.div></div></section>; }
