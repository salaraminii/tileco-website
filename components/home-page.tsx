"use client";

import Link from "next/link";
import type { TileProduct } from "../data/tile-products";
import { architecturalCollections, productsForArchitecturalCollection } from "../lib/products/collections";
import { getProductFamilies } from "../lib/products/families";
import { localePath } from "../lib/locale-routes";
import type { PublicTeamMember } from "../lib/cms/public";
import { ContactSection } from "./contact-section";
import { ContactTeamSection } from "./contact-team-section";
import { HomeHero } from "./home-hero";
import { SurfaceImage } from "./surface-image";

type Locale = "en" | "sv";

const copy = {
  en: {
    trustLabel: "Project support",
    trust: [["01", "Product selection", "Curated surfaces for residential, commercial and architectural applications."], ["02", "Technical documentation", "Available product information is reviewed before project use."], ["03", "Sample coordination", "Samples can be requested to evaluate colour, finish and material suitability."], ["04", "Project supply", "Support for project quantities, delivery planning and sourcing requirements."]],
    collections: ["Featured collections", "Material directions for specification-led spaces.", "Explore all collections"],
    scandi: ["Designed for Scandinavian architecture", "Quiet palettes. Natural texture. Clear specification.", "TileCo works with a restrained material language: warm neutrals, mineral greys and measured contrast, selected for interior continuity and practical project use across Northern Europe."],
    surfaces: ["Featured surfaces", "Families, not a wall of variants.", "Explore surfaces", "colours", "formats"],
    process: ["Project support", "A clear route from requirement to supply.", "Define", "Select", "Verify", "Supply"],
    technical: ["Built for European projects", "Documentation that supports the right decisions.", "Depending on the selected surface and project requirements, available documentation may include CE context, Declaration of Performance, EN 14411 information, water absorption, slip resistance, frost resistance and breaking strength. Availability is confirmed during specification."],
    audiences: ["Who we work with", "Built around the people who specify, deliver and distribute.", ["Architects & Designers", "Specification support, samples and materials for a clear design decision."], ["Contractors", "Project quantities, delivery planning and technical coordination."], ["Distributors", "A considered supply relationship for wholesale and recurring orders."]],
    inspiration: ["Project inspiration", "Surfaces in architectural context.", "The following scenes are application inspiration, not claimed TileCo case studies."],
    sample: ["Specify with confidence.", "Request a material sample for your project before moving into procurement.", "Request a project sample"],
    rfq: ["Talk to our team", "Tell us what you are sourcing. We will help structure the next material, documentation and supply conversation.", "Request pricing"],
  },
  sv: {
    trustLabel: "Projektstöd",
    trust: [["01", "Produkturval", "Utvalda ytor för bostäder, kommersiella och arkitektoniska miljöer."], ["02", "Teknisk dokumentation", "Tillgänglig produktinformation granskas före projektanvändning."], ["03", "Provkoordinering", "Prover kan begäras för att bedöma kulör, yta och materialets lämplighet."], ["04", "Projektleverans", "Stöd för projektkvantiteter, leveransplanering och sourcingkrav."]],
    collections: ["Utvalda kollektioner", "Materialriktningar för specifikationsdrivna miljöer.", "Utforska alla kollektioner"],
    scandi: ["Utformat för skandinavisk arkitektur", "Lugna paletter. Naturlig textur. Tydlig specifikation.", "TileCo arbetar med ett återhållet materialspråk: varma neutrala toner, mineraliska gråskalor och avvägd kontrast, utvalda för inre kontinuitet och praktisk projektanvändning i norra Europa."],
    surfaces: ["Utvalda ytor", "Familjer, inte en vägg av varianter.", "Utforska ytor", "kulörer", "format"],
    process: ["Projektstöd", "En tydlig väg från behov till leverans.", "Definiera", "Välj", "Verifiera", "Leverera"],
    technical: ["Byggt för europeiska projekt", "Dokumentation som stödjer rätt beslut.", "Beroende på vald yta och projektets krav kan tillgänglig dokumentation omfatta CE-sammanhang, prestandadeklaration, EN 14411-information, vattenabsorption, halkmotstånd, frostbeständighet och brottstyrka. Tillgänglighet bekräftas under specifikationen."],
    audiences: ["Vem vi arbetar med", "Byggt kring dem som specificerar, levererar och distribuerar.", ["Arkitekter & Designers", "Specifikationsstöd, prover och material för ett tydligt designbeslut."], ["Entreprenörer", "Projektkvantiteter, leveransplanering och teknisk samordning."], ["Distributörer", "Ett genomtänkt leveranssamarbete för grossistledet och återkommande order."]],
    inspiration: ["Projektinspiration", "Ytor i arkitektoniskt sammanhang.", "Scenerna nedan är applikationsinspiration, inte påstådda TileCo-projekt."],
    sample: ["Specificera med trygghet.", "Begär ett materialprov för ert projekt innan ni går vidare till inköp.", "Begär projektprov"],
    rfq: ["Prata med vårt team", "Berätta vad ni söker. Vi hjälper er att strukturera nästa samtal om material, dokumentation och leverans.", "Begär pris"],
  },
} as const;

export function HomePage({ locale, members, products }: { locale: Locale; members: PublicTeamMember[]; products: TileProduct[] }) {
  const t = copy[locale], families = getProductFamilies(products.filter((product) => product.featured)).slice(0, 8);
  return <>
    <HomeHero locale={locale}/>
    <TrustPillars items={t.trust} label={t.trustLabel}/>
    <FeaturedCollections locale={locale} products={products} title={t.collections[0]} subtitle={t.collections[1]} cta={t.collections[2]}/>
    <ScandinavianStory locale={locale} copy={t.scandi}/>
    <FeaturedSurfaces locale={locale} families={families} copy={t.surfaces}/>
    <SupplyTimeline copy={t.process}/>
    <TechnicalConfidence copy={t.technical}/>
    <AudienceSection locale={locale} copy={t.audiences}/>
    <Inspiration copy={t.inspiration}/>
    <SampleCta locale={locale} copy={t.sample}/>
    <RfqCta locale={locale} copy={t.rfq}/>
    <ContactSection id="contact" locale={locale}/>
    <ContactTeamSection locale={locale} members={members}/>
  </>;
}

function TrustPillars({ items, label }: { items: readonly (readonly [string, string, string])[]; label: string }) { return <section className="bg-[#fbfaf6] py-20 text-[#303a31] md:py-28" data-header-tone="light"><div className="container"><div className="grid gap-8 md:grid-cols-[.62fr_1.38fr]"><p className="eyebrow pt-2 text-[var(--label)]">{label}</p><div className="grid border-t border-[#202420]/16 sm:grid-cols-2">{items.map(([number, title, body]) => <article className="border-b border-[#202420]/16 py-7 sm:px-5 sm:first:pl-0" key={title}><p className="eyebrow text-[var(--label)]">{number}</p><h2 className="display mt-4 text-3xl leading-none">{title}</h2><p className="mt-4 max-w-sm text-sm leading-6 text-[#585b55]">{body}</p></article>)}</div></div></div></section>; }

function FeaturedCollections({ cta, locale, products, subtitle, title }: { cta: string; locale: Locale; products: TileProduct[]; subtitle: string; title: string }) {
  return <section className="surface-light py-20 md:py-28" id="collections"><div className="container"><SectionLead label={title} title={subtitle}/><div className="mt-12 grid gap-7 md:grid-cols-2">{architecturalCollections.map((collection) => { const items = productsForArchitecturalCollection(collection, products), content = collection.copy[locale]; return <Link className="group relative flex min-h-[25rem] overflow-hidden bg-[#29382e] p-7 text-[#f7f5ef] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-5 focus-visible:outline-[#314438] sm:p-9" href={localePath(locale, `/collections/${collection.slug}`)} key={collection.slug}><SurfaceImage alt={content.imageAlt} className="object-cover opacity-88 transition-transform duration-700 ease-out group-hover:scale-[1.025] motion-reduce:transition-none" sizes="(max-width: 767px) calc(100vw - 2.5rem), 50vw" src={collection.image}/><div className="absolute inset-0 bg-gradient-to-t from-[#172119]/90 via-[#172119]/38 to-[#172119]/8"/><div className="relative z-10 mt-auto"><p className="eyebrow text-[#f2eee4]/78">{items.length} {locale === "en" ? "surfaces" : "ytor"}</p><h3 className="display mt-4 text-4xl leading-[.92] sm:text-5xl">{content.name}</h3><p className="mt-4 max-w-md text-sm leading-6 text-[#f7f5ef]/90">{content.short}</p><span className="mt-6 inline-flex min-h-11 items-center border-b border-[#f7f5ef]/70 pb-1 text-[.68rem] font-bold uppercase tracking-[.12em] text-[#f7f5ef] underline-offset-6">{cta} ↗</span></div></Link>; })}</div></div></section>;
}

function ScandinavianStory({ copy: [label, title, body], locale }: { copy: readonly [string, string, string]; locale: Locale }) { return <section className="gradient-mineral py-20 md:py-28"><div className="container grid gap-12 lg:grid-cols-[.88fr_1.12fr] lg:items-center"><div className="relative aspect-[.98] overflow-hidden bg-[#d8d3c6]"><SurfaceImage alt={locale === "en" ? "Large-format porcelain in a calm Scandinavian architectural interior" : "Storformatsporslin i en lugn skandinavisk arkitektonisk interiör"} className="object-cover" sizes="(max-width: 1023px) calc(100vw - 2.5rem), 46vw" src="/images/architectural-lobby-porcelain.webp"/></div><div className="lg:pl-12"><p className="eyebrow text-[var(--label)]">{label}</p><h2 className="display mt-6 max-w-3xl text-5xl leading-[.92] sm:text-6xl">{title}</h2><p className="mt-8 max-w-xl text-lg leading-8 text-[#585b55]">{body}</p></div></div></section>; }

function FeaturedSurfaces({ copy: [label, title, cta, colours, formats], families, locale }: { copy: readonly [string, string, string, string, string]; families: ReturnType<typeof getProductFamilies>; locale: Locale }) { return <section className="bg-[#fbfaf6] py-20 md:py-28" id="surfaces"><div className="container"><SectionLead label={label} title={title}/><div className="mt-12 grid gap-x-7 gap-y-14 sm:grid-cols-2 xl:grid-cols-4">{families.map((family) => <Link className="group border-t border-[#202420]/18 pt-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-5" href={localePath(locale, `/products/${family.representative.slug}`)} key={family.key}><div className="relative aspect-[1.08] overflow-hidden bg-white"><SurfaceImage alt={`${family.representative.collection} TileCo surface`} className="object-contain p-6 transition-transform duration-500 group-hover:scale-[1.025] motion-reduce:transition-none" sizes="(max-width: 639px) calc(100vw - 2.5rem), (max-width: 1279px) 50vw, 25vw" src={family.representative.images.card ?? family.representative.images.primary}/></div><h3 className="display mt-5 text-3xl leading-none">{family.representative.collection}</h3><p className="mt-3 text-sm leading-6 text-[#585b55]">{family.colors.length} {colours} · {family.sizes.length} {formats}</p><span className="mt-5 inline-flex min-h-11 items-center text-[.68rem] font-bold uppercase tracking-[.12em] underline underline-offset-6">{cta} ↗</span></Link>)}</div></div></section>; }

function SupplyTimeline({ copy: [label, title, ...steps] }: { copy: readonly string[] }) { return <section className="surface-dark py-20 text-[#f7f5ef] md:py-28" data-header-tone="dark"><div className="container"><SectionLead inverse label={label} title={title}/><ol className="mt-12 grid border-t border-white/20 md:grid-cols-2 xl:grid-cols-4">{steps.map((step, index) => <li className="border-b border-white/20 px-0 py-7 md:pr-8 xl:py-9" key={step}><p className="eyebrow text-white/52">{String(index + 1).padStart(2, "0")}</p><h3 className="display mt-5 text-3xl leading-none">{step}</h3></li>)}</ol></div></section>; }

function TechnicalConfidence({ copy: [label, title, body] }: { copy: readonly [string, string, string] }) { return <section className="surface-light py-20 md:py-28" id="technical"><div className="container grid gap-10 md:grid-cols-[.62fr_1.38fr]"><p className="eyebrow pt-2 text-[var(--label)]">{label}</p><div><h2 className="display max-w-4xl text-5xl leading-[.92] sm:text-6xl">{title}</h2><p className="mt-8 max-w-2xl text-lg leading-8 text-[#585b55]">{body}</p></div></div></section>; }

function AudienceSection({ copy: [label, title, ...audiences], locale }: { copy: readonly [string, string, readonly [string, string], readonly [string, string], readonly [string, string]]; locale: Locale }) { const slugs = ["architects-designers", "contractors", "distributors"] as const; return <section className="gradient-mineral py-20 md:py-28" id="professionals"><div className="container"><SectionLead label={label} title={title}/><div className="mt-12 grid gap-7 lg:grid-cols-3">{audiences.map(([name, body], index) => <Link className="group border-t border-[#202420]/18 pt-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-5" href={localePath(locale, `/professionals/${slugs[index]}`)} key={name}><h3 className="display text-4xl leading-[.94]">{name}</h3><p className="mt-6 text-base leading-7 text-[#585b55]">{body}</p><span className="mt-7 inline-flex min-h-11 items-center text-[.68rem] font-bold uppercase tracking-[.12em] underline underline-offset-6">{locale === "en" ? "How we support" : "Så stöttar vi"} ↗</span></Link>)}</div></div></section>; }

function Inspiration({ copy: [label, title, body] }: { copy: readonly [string, string, string] }) { return <section className="bg-[#fbfaf6] py-20 md:py-28"><div className="container"><div className="relative aspect-[1.85] overflow-hidden bg-[#d8d3c6]"><SurfaceImage alt="Porcelain surface in an architectural hospitality setting" className="object-cover" sizes="(max-width: 1023px) 100vw, 90vw" src="/images/application-hospitality.webp"/><div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#142019]/82 to-transparent p-7 text-[#f7f5ef] sm:p-10"><p className="eyebrow text-white/65">{label}</p><h2 className="display mt-4 max-w-2xl text-4xl leading-[.92] sm:text-6xl">{title}</h2></div></div><p className="mt-6 max-w-2xl text-sm leading-6 text-[#585b55]">{body}</p></div></section>; }

function SampleCta({ copy: [title, body, cta], locale }: { copy: readonly [string, string, string]; locale: Locale }) { return <section className="surface-mineral py-20 md:py-28"><div className="container grid gap-10 md:grid-cols-[.62fr_1.38fr]"><p className="eyebrow pt-2 text-[var(--label)]">TileCo</p><div><h2 className="display max-w-4xl text-5xl leading-[.92] sm:text-6xl">{title}</h2><p className="mt-7 max-w-xl text-lg leading-8 text-[#585b55]">{body}</p><Link className="button button-dark mt-9" href={localePath(locale, "/request-sample")}>{cta}<span aria-hidden="true" className="arrow">↗</span></Link></div></div></section>; }

function RfqCta({ copy: [title, body, cta], locale }: { copy: readonly [string, string, string]; locale: Locale }) { return <section className="bg-[#1f2a23] py-20 text-[#f7f5ef] md:py-28" data-header-tone="dark"><div className="container grid gap-10 md:grid-cols-[.62fr_1.38fr]"><p className="eyebrow pt-2 text-white/55">B2B</p><div><h2 className="display max-w-4xl text-5xl leading-[.92] sm:text-6xl">{title}</h2><p className="mt-7 max-w-xl text-lg leading-8 text-white/72">{body}</p><Link className="button button-light mt-9" href={localePath(locale, "/request-quote")}>{cta}<span aria-hidden="true" className="arrow">↗</span></Link></div></div></section>; }

function SectionLead({ inverse = false, label, title }: { inverse?: boolean; label: string; title: string }) { return <div className="grid gap-8 md:grid-cols-[.62fr_1.38fr]"><p className={`eyebrow pt-2 ${inverse ? "text-white/55" : "text-[var(--label)]"}`}>{label}</p><h2 className="display max-w-4xl text-5xl leading-[.92] sm:text-6xl">{title}</h2></div>; }
