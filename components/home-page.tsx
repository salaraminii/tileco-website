"use client";

import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef } from "react";
import { AboutSection } from "./about-section";
import { ApplicationsSection } from "./applications-section";
import { ContactSection } from "./contact-section";
import { ContactTeamSection } from "./contact-team-section";
import { ArchitecturalInspirationSection, CommercialCtaSection, ProfessionalBuyersSection, PurchasingProcessSection } from "./home-commercial-sections";
import { CurtainTransition } from "./curtain-transition";
import { scrollToHomeSection } from "./home-section-link";
import { HomeHero } from "./home-hero";
import { SurfaceImage } from "./surface-image";
import { TransitionLine } from "./transition-line";
import { SwedenEditSection } from "./sweden-edit-section";
import { QuickProductDiscovery } from "./quick-product-discovery";
import { ShopByLook } from "./shop-by-look";
import type { PublicTeamMember } from "../lib/cms/public";
import type { TileProduct } from "../data/tile-products";
import type { PublicContentBlock } from "../lib/cms/content";

type Locale = "en" | "sv";
const copy = {
  en: { featuredLabel: "Featured porcelain", featured: "Large format. Quietly exact.", featuredText: "A considered porcelain palette for hospitality and commercial interiors — from textured walls to high-performance floors.", allProducts: "View all products" },
  sv: { featuredLabel: "Utvalt porslin", featured: "Storformat. Exakt i det tysta.", featuredText: "En genomtänkt porslinspalett för hotell och kommersiella interiörer — från texturerade väggar till högpresterande golv.", allProducts: "Visa alla produkter" },
} as const;
const imageAlt = { en: { hospitality: "Textured ceramic walls and porcelain floor tiles in a hospitality interior" }, sv: { hospitality: "Texturerade keramikväggar och porslinsgolv i en hotellmiljö" } };

export function HomePage({ locale, members, products, content }: { locale: Locale; members: PublicTeamMember[]; products: TileProduct[]; content: Record<string, PublicContentBlock> }) {
  const t = copy[locale], alt = imageAlt[locale];
  useEffect(() => { const go = () => { const id = location.hash.slice(1); if (id) window.setTimeout(() => scrollToHomeSection(id, matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"), 40); }; go(); addEventListener("hashchange", go); return () => removeEventListener("hashchange", go); }, []);
  return <>
    <HomeHero locale={locale} contentBlock={content["homepage.hero"]}/>
    <QuickProductDiscovery locale={locale} products={products}/>
    <SwedenEditSection locale={locale} products={products}/>
    <ShopByLook locale={locale} products={products}/>
    <ApplicationsSection locale={locale}/>
    <TransitionLine />
    <AboutSection locale={locale}/>
    <TransitionLine />
    <CurtainTransition distance="150svh"><FeaturedPorcelain alt={alt.hospitality} allProducts={t.allProducts} featured={t.featured} label={t.featuredLabel} locale={locale} text={t.featuredText}/><ProfessionalBuyersSection locale={locale} contentBlock={content["homepage.professional-buyers"]}/></CurtainTransition>
    <ArchitecturalInspirationSection locale={locale} contentBlock={content["homepage.architectural-inspiration"]}/>
    <PurchasingProcessSection locale={locale} contentBlock={content["homepage.purchasing-process"]}/>
    <CommercialCtaSection locale={locale} contentBlock={content["homepage.final-cta"]}/>
    <TransitionLine tone="dark" />
    <ContactSection id="contact" locale={locale}/>
    <ContactTeamSection locale={locale} members={members}/>
  </>;
}

function FeaturedPorcelain({ alt, allProducts, featured, label, locale, text }: { alt: string; allProducts: string; featured: string; label: string; locale: Locale; text: string }) { const section = useRef<HTMLElement>(null); const reduced = useReducedMotion(); const { scrollYProgress } = useScroll({ target: section, offset: ["start end", "end start"] }); const imageY = useTransform(scrollYProgress, [0, 1], [32, -8]); const imageScale = useTransform(scrollYProgress, [0, 1], [1.02, 1]); const textY = useTransform(scrollYProgress, [0, 1], [20, 0]); const textOpacity = useTransform(scrollYProgress, [0, .45], [.35, 1]); return <section className="surface-light py-24 md:py-30" id="products-featured" ref={section}><div className="container grid gap-12 lg:grid-cols-[.88fr_1.12fr] lg:items-center"><motion.div className="relative aspect-[.9] overflow-hidden bg-[#d8d3c6]" style={reduced ? undefined : { scale: imageScale, y: imageY }}><SurfaceImage alt={alt} className="object-cover" sizes="(max-width: 1023px) 100vw, 44vw" src="/images/application-hospitality.webp"/></motion.div><motion.div className="lg:pl-12" style={reduced ? undefined : { opacity: textOpacity, y: textY }}><p className="eyebrow mb-5 text-[#69796b]">{label}</p><h2 className="display text-5xl leading-[.94] sm:text-6xl">{featured}</h2><p className="mt-7 max-w-md text-lg leading-8 text-[#585b55]">{text}</p><Link className="mt-9 inline-block text-[.72rem] font-bold uppercase tracking-[.12em] underline underline-offset-7" href={locale === "sv" ? "/sv/products" : "/products"}>{allProducts} ↗</Link></motion.div></div></section>; }
