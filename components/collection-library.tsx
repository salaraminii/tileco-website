"use client";

import { AnimatePresence, motion } from "framer-motion";
import { createPortal } from "react-dom";
import { useEffect, useMemo, useRef, useState } from "react";
import { categoryLabel, products, type Locale, type Product } from "../data/products";
import { scrollToHomeSection } from "./home-section-link";
import { trackEvent } from "../lib/analytics";
import { SurfaceImage } from "./surface-image";
import { useDrawerAccessibility } from "./ui/drawer-accessibility";

type FilterGroup = "material" | "application" | "finish" | "format";

const filters = {
  material: ["all", "porcelain", "ceramic"],
  application: ["all", "bathroom", "kitchen", "commercial", "hospitality", "outdoor", "floor", "wall"],
  finish: ["all", "matt", "polished", "textured", "stone", "concrete", "marble"],
  format: ["all", "30×60", "60×60", "60×120", "80×80", "120×120", "large"],
} as const;

const detailCopy = {
  en: { technical: "Technical data", colorSurface: "Color / surface", indoorOutdoor: "Indoor / outdoor", wallFloor: "Wall / floor", water: "Water absorption", slip: "Slip resistance", frost: "Frost resistance", shade: "Shade variation", edge: "Edge type", origin: "Country of origin", packaging: "Packaging", pieces: "Pieces per box", sqmBox: "m² per box", boxes: "Boxes per pallet", sqmPallet: "m² per pallet", weightBox: "Weight per box", weightPallet: "Weight per pallet", request: "Available on request", documents: "Technical documentation", sample: "Sample request", sampleText: "Samples can be discussed based on collection, destination and commercial requirement.", sampleButton: "Request sample", related: "Related collections", documentPending: "Document pending", technicalSheet: "Technical Data Sheet", declaration: "Declaration of Performance", ce: "CE Documentation", installation: "Installation Guidance", packing: "Packing Information", sampleInquiry: "Sample request" },
  sv: { technical: "Tekniska data", colorSurface: "Kulör / yta", indoorOutdoor: "Inomhus / utomhus", wallFloor: "Vägg / golv", water: "Vattenabsorption", slip: "Halkmotstånd", frost: "Frostbeständighet", shade: "Nyansering", edge: "Kanttyp", origin: "Ursprungsland", packaging: "Förpackning", pieces: "Antal per kartong", sqmBox: "m² per kartong", boxes: "Kartonger per pall", sqmPallet: "m² per pall", weightBox: "Vikt per kartong", weightPallet: "Vikt per pall", request: "Tillgängligt på begäran", documents: "Teknisk dokumentation", sample: "Provförfrågan", sampleText: "Prover kan diskuteras utifrån kollektion, destination och kommersiellt behov.", sampleButton: "Begär prov", related: "Relaterade kollektioner", documentPending: "Dokument inväntas", technicalSheet: "Tekniskt datablad", declaration: "Prestandadeklaration", ce: "CE-dokumentation", installation: "Installationsanvisning", packing: "Förpackningsinformation", sampleInquiry: "Provförfrågan" },
} as const;

const copy = {
  en: {
    eyebrow: "04 — Collections",
    title: "Surfaces selected for professional projects.",
    text: "Explore a focused selection of porcelain and ceramic surfaces for commercial, hospitality, residential and distribution requirements.",
    material: "Material", application: "Application", finish: "Finish", format: "Format", all: "All",
    porcelain: "Porcelain", ceramic: "Ceramic", bathroom: "Bathroom", kitchen: "Kitchen", commercial: "Commercial", hospitality: "Hospitality", outdoor: "Outdoor", floor: "Floor", wall: "Wall",
    matt: "Matt", polished: "Polished", textured: "Textured", stone: "Stone effect", concrete: "Concrete effect", marble: "Marble effect", large: "Large format",
    results: "collections", select: "View collection", close: "Close collection details", details: "Collection details", applicationImage: "Application image", materialImage: "Material detail image",
    materialLabel: "Material", applications: "Applications", finishLabel: "Finish", formats: "Available formats", thickness: "Thickness", rectified: "Rectified edges", suitability: "Suitability",
    yes: "Yes", no: "No", documentation: "Technical documentation", documentationText: "Available on request. Final project documentation is confirmed during specification.", samples: "Samples", samplesText: "Sample availability is confirmed with the inquiry.", quote: "Request a quote", inquiry: "Product inquiry",
  },
  sv: {
    eyebrow: "04 — Kollektioner",
    title: "Ytor utvalda för professionella projekt.",
    text: "Utforska ett fokuserat urval av porslins- och keramikytor för kommersiella projekt, hotell, bostäder och distribution.",
    material: "Material", application: "Användning", finish: "Yta", format: "Format", all: "Alla",
    porcelain: "Porslin", ceramic: "Keramik", bathroom: "Badrum", kitchen: "Kök", commercial: "Kommersiellt", hospitality: "Hotell", outdoor: "Utomhus", floor: "Golv", wall: "Vägg",
    matt: "Matt", polished: "Polerad", textured: "Texturerad", stone: "Steneffekt", concrete: "Betongeffekt", marble: "Marmoreffekt", large: "Storformat",
    results: "kollektioner", select: "Visa kollektion", close: "Stäng kollektionsdetaljer", details: "Kollektionsdetaljer", applicationImage: "Användningsbild", materialImage: "Materialdetalj",
    materialLabel: "Material", applications: "Användningsområden", finishLabel: "Yta", formats: "Tillgängliga format", thickness: "Tjocklek", rectified: "Rektifierade kanter", suitability: "Lämplighet",
    yes: "Ja", no: "Nej", documentation: "Teknisk dokumentation", documentationText: "Tillgänglig på begäran. Slutlig projektdokumentation bekräftas vid specificering.", samples: "Prover", samplesText: "Provets tillgänglighet bekräftas i samband med förfrågan.", quote: "Begär offert", inquiry: "Produktförfrågan",
  },
} as const;

function labelFor(value: string, locale: Locale) {
  const labels = copy[locale] as Record<string, string>;
  return labels[value] ?? value;
}

function applicationLabel(value: Product["application"][number], locale: Locale) {
  const labels: Record<Locale, Record<Product["application"][number], string>> = {
    en: { Wall: "Wall", Floor: "Floor", Indoor: "Indoor", Outdoor: "Outdoor" },
    sv: { Wall: "Vägg", Floor: "Golv", Indoor: "Inomhus", Outdoor: "Utomhus" },
  };
  return labels[locale][value];
}

function productMatches(product: Product, current: Record<FilterGroup, string>) {
  const surface = product.surface.toLowerCase();
  const use = product.recommendedUse.join(" ").toLowerCase();
  const material = current.material === "all" || product.type.toLowerCase() === current.material;
  const application = current.application === "all" ||
    (current.application === "bathroom" && use.includes("bathroom")) ||
    (current.application === "kitchen" && use.includes("kitchen")) ||
    (current.application === "commercial" && (use.includes("commercial") || use.includes("retail"))) ||
    (current.application === "hospitality" && (use.includes("hospitality") || use.includes("hotel") || use.includes("restaurant") || use.includes("lobb"))) ||
    (current.application === "outdoor" && product.application.includes("Outdoor")) ||
    (current.application === "floor" && product.application.includes("Floor")) ||
    (current.application === "wall" && product.application.includes("Wall"));
  const finish = current.finish === "all" ||
    (current.finish === "matt" && product.finish === "Matt") ||
    (current.finish === "polished" && product.finish === "Polished") ||
    (current.finish === "textured" && (product.finish === "Structured" || surface.includes("textured") || surface.includes("relief"))) ||
    (current.finish === "stone" && /stone|travertine|limestone|basalt|slate/.test(surface)) ||
    (current.finish === "concrete" && surface.includes("concrete")) ||
    (current.finish === "marble" && surface.includes("marble"));
  const format = current.format === "all" ||
    (current.format === "large" && product.sizes.some((size) => size.startsWith("120"))) ||
    product.sizes.some((size) => size === current.format);
  return material && application && finish && format;
}

export function CollectionLibrary({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const [current, setCurrent] = useState<Record<FilterGroup, string>>({ material: "all", application: "all", finish: "all", format: "all" });
  const [selected, setSelected] = useState<{ product: Product; trigger: HTMLElement } | null>(null);
  useEffect(() => { trackEvent("collection_viewed", { locale, page: window.location.pathname, cta_location: "collection_library" }); }, [locale]);
  useEffect(() => { const setApplication = (event: Event) => { const application = (event as CustomEvent<string>).detail; if (filters.application.includes(application as typeof filters.application[number])) setCurrent({ material: "all", application, finish: "all", format: "all" }); }; window.addEventListener("tileco:collection-filter", setApplication); return () => window.removeEventListener("tileco:collection-filter", setApplication); }, []);
  const visible = useMemo(() => products.filter((product) => productMatches(product, current)), [current]);

  return <section className="gradient-sage py-24 md:py-32" id="collections">
    <div className="container">
      <div className="grid gap-10 md:grid-cols-[.62fr_1.38fr]">
        <p className="eyebrow pt-3 text-[var(--label)]">{t.eyebrow}</p>
        <div><h2 className="display max-w-4xl text-5xl leading-[.94] sm:text-6xl lg:text-7xl">{t.title}</h2><p className="mt-8 max-w-2xl text-lg leading-8 text-[#585b55]">{t.text}</p></div>
      </div>
      <div className="mt-16 border-y border-[#202420]/15 py-7 md:mt-20">
        <div className="grid gap-x-8 gap-y-7 xl:grid-cols-4">
          {(Object.keys(filters) as FilterGroup[]).map((group) => <FilterControls key={group} group={group} locale={locale} selected={current[group]} setSelected={(value) => setCurrent((existing) => ({ ...existing, [group]: value }))}/>) }
        </div>
      </div>
      <p className="mt-7 text-[.68rem] font-bold uppercase tracking-[.13em] text-[var(--label)]">{visible.length} {t.results}</p>
      <div className="mt-10 grid gap-x-7 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map((product, index) => <CollectionCard index={index} key={product.slug} locale={locale} product={product} onSelect={(trigger) => setSelected({ product, trigger })}/>) }
      </div>
      {!visible.length && <p className="mt-12 text-lg text-[#585b55]">{locale === "en" ? "No collections match this selection." : "Inga kollektioner matchar detta urval."}</p>}
    </div>
    <AnimatePresence>{selected && <CollectionDrawer locale={locale} product={selected.product} onClose={() => setSelected(null)} trigger={selected.trigger}/>}</AnimatePresence>
  </section>;
}

function FilterControls({ group, locale, selected, setSelected }: { group: FilterGroup; locale: Locale; selected: string; setSelected: (value: string) => void }) {
  const t = copy[locale];
  return <fieldset><legend className="eyebrow mb-4 text-[#6f756c]">{t[group]}</legend><div className="flex flex-wrap gap-x-4 gap-y-3">{filters[group].map((value) => <button aria-pressed={selected === value} className={`border-b pb-1 text-[.67rem] font-bold uppercase tracking-[.11em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#314438] ${selected === value ? "border-[#314438] text-[#203128]" : "border-transparent text-[#74776f] hover:border-[#74776f] hover:text-[#203128]"}`} key={value} onClick={() => setSelected(value)} type="button">{labelFor(value, locale)}</button>)}</div></fieldset>;
}

function CollectionCard({ index, locale, product, onSelect }: { index: number; locale: Locale; product: Product; onSelect: (trigger: HTMLElement) => void }) {
  const t = copy[locale];
  const editorial = index === 0 || index === 7;
  return <button aria-label={`${t.select}: ${product.name}`} className={`group text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-[#314438] ${editorial ? "xl:col-span-2" : ""}`} onClick={(event) => { trackEvent("product_drawer_opened", { locale, page: window.location.pathname, product: product.name, collection: product.name, cta_location: "collection_card" }); onSelect(event.currentTarget); }} type="button">
    <div className={`relative overflow-hidden bg-[#ded9cd] ${editorial ? "aspect-[1.45]" : "aspect-[1.05]"}`}><SurfaceImage alt={`${product.name} — ${product.surface}`} className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025]" sizes={editorial ? "(max-width: 639px) 100vw, (max-width: 1279px) 50vw, 66vw" : "(max-width: 639px) 100vw, (max-width: 1279px) 50vw, 33vw"} src={product.image}/><div className="absolute inset-0 bg-[#203128]/0 transition-colors duration-500 group-hover:bg-[#203128]/10" /></div>
    <div className="mt-5 grid gap-3 border-t border-[#202420]/15 pt-4 transition-colors duration-500 group-hover:border-[#314438]/55"><h3 className="display text-3xl leading-none text-[#203128]">{product.name}</h3><div className="flex flex-wrap gap-x-3 gap-y-1 text-[.65rem] font-bold uppercase tracking-[.11em] text-[#676c64]"><span>{product.type === "Porcelain" ? t.porcelain : t.ceramic}</span><span aria-hidden="true">/</span><span>{product.application.filter((value) => value === "Floor" || value === "Wall").map((value) => applicationLabel(value, locale)).join(" / ") || (locale === "en" ? "Interior" : "Interiör")}</span><span aria-hidden="true">/</span><span>{product.finish === "Structured" ? t.textured : product.finish === "Polished" ? t.polished : product.finish === "Matt" ? t.matt : product.finish}</span></div><p className="text-sm text-[#60645d]">{product.sizes.join(" · ")} cm</p></div>
  </button>;
}

function CollectionDrawer({ locale, product, onClose, trigger }: { locale: Locale; product: Product; onClose: () => void; trigger: HTMLElement }) {
  const t = copy[locale], d = detailCopy[locale], closeRef = useRef<HTMLButtonElement>(null), overlayRef = useRef<HTMLDivElement>(null);
  const finish = product.finish === "Structured" ? t.textured : product.finish === "Polished" ? t.polished : product.finish === "Matt" ? t.matt : product.finish;
  const suitability = product.application.includes("Outdoor") ? (locale === "en" ? "Indoor / outdoor" : "Inomhus / utomhus") : (locale === "en" ? "Indoor" : "Inomhus");
  const surfaceApplications = product.application.filter((item) => item === "Wall" || item === "Floor").map((item) => applicationLabel(item, locale)).join(" / ") || d.request;
  const value = (item?: string) => item ?? d.request;
  const specs = [[t.materialLabel, product.type === "Porcelain" ? t.porcelain : t.ceramic], [t.formats, `${product.sizes.join(" · ")} cm`], [t.finishLabel, finish], [t.thickness, product.thickness], [t.rectified, product.rectified ? t.yes : t.no], [d.colorSurface, `${product.color} / ${product.surface}`], [t.applications, product.application.map((item) => applicationLabel(item, locale)).join(" / ")], [d.indoorOutdoor, suitability], [d.wallFloor, surfaceApplications], [d.water, product.waterAbsorption], [d.slip, value(product.technical?.slipResistance)], [d.frost, value(product.technical?.frostResistance)], [d.shade, value(product.technical?.shadeVariation)], [d.edge, value(product.technical?.edgeType)], [d.origin, value(product.technical?.countryOfOrigin)], [d.packaging, value(product.technical?.packaging)], [d.pieces, value(product.technical?.piecesPerBox)], [d.sqmBox, value(product.technical?.sqmPerBox)], [d.boxes, value(product.technical?.boxesPerPallet)], [d.sqmPallet, value(product.technical?.sqmPerPallet)], [d.weightBox, value(product.technical?.weightPerBox)], [d.weightPallet, value(product.technical?.weightPerPallet)]];
  const documents = [[d.technicalSheet, product.documents?.technicalDataSheet], [d.declaration, product.documents?.declarationOfPerformance], [d.ce, product.documents?.ceDocumentation], [d.installation, product.documents?.installationGuidance], [d.packing, product.documents?.packingInformation]];
  const related = products.filter((item) => item.slug !== product.slug && (item.type === product.type || item.finish === product.finish || item.application.some((application) => product.application.includes(application)))).slice(0, 3);
  useDrawerAccessibility({ closeButtonRef: closeRef, onClose, overlayRef, trigger });
  const contact = (subject: string) => { if (/sample/i.test(subject)) trackEvent("sample_requested", { locale, page: window.location.pathname, product: product.name, cta_location: "product_drawer" }); else trackEvent("quote_started", { locale, page: window.location.pathname, product: product.name, cta_location: "product_drawer" }); window.dispatchEvent(new CustomEvent("tileco:product-inquiry", { detail: subject })); onClose(); window.setTimeout(() => scrollToHomeSection("contact", "smooth"), 50); };
  return createPortal(<motion.div animate={{ opacity: 1 }} className="fixed inset-0 z-[200] bg-[#142019]/34" exit={{ opacity: 0 }} initial={{ opacity: 0 }} onClick={onClose} ref={overlayRef}><motion.aside animate={{ x: 0 }} aria-describedby="collection-description" aria-label={`${t.details}: ${product.name}`} aria-modal="true" className="absolute right-0 top-0 h-[100dvh] w-full overflow-y-auto bg-[linear-gradient(145deg,#f7f3ea,#efede4)] text-[#203128] sm:w-[82vw] lg:w-[62vw]" exit={{ x: "100%" }} initial={{ x: "100%" }} onClick={(event) => event.stopPropagation()} role="dialog" transition={{ duration: .7, ease: [0.76, 0, 0.24, 1] }}><div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#203128]/12 bg-[#f7f3ea]/95 px-6 py-5 backdrop-blur-sm sm:px-9"><p className="eyebrow text-[var(--label)]">{t.details}</p><button aria-label={t.close} className="grid size-11 place-items-center text-2xl transition-colors hover:text-[var(--label)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#314438]" onClick={onClose} ref={closeRef} type="button">×</button></div><div className="px-6 pb-14 pt-8 sm:px-9 sm:pb-16"><div className="grid gap-5 sm:grid-cols-2"><div className="relative aspect-[1.28] overflow-hidden bg-[#ded9cd] sm:col-span-2"><SurfaceImage alt={`${product.name} — ${t.applicationImage}`} className="object-cover" sizes="(max-width: 639px) 100vw, 62vw" src={product.images.primary}/></div><div className="relative aspect-[.9] overflow-hidden bg-[#ded9cd]"><SurfaceImage alt={`${product.name} — ${t.materialImage}`} className="object-cover" sizes="(max-width: 639px) 100vw, 31vw" src={product.images.detail}/></div><div className="relative aspect-[.9] overflow-hidden bg-[#ded9cd]"><SurfaceImage alt={`${product.name} — secondary application`} className="object-cover" sizes="(max-width: 639px) 100vw, 31vw" src={product.images.secondary}/></div></div><p className="eyebrow mt-10 text-[var(--label)]">{categoryLabel(product.category, locale)}</p><h2 className="display mt-4 text-5xl leading-[.92] sm:text-6xl">{product.name}</h2><p className="mt-4 text-[.7rem] font-bold uppercase tracking-[.11em] text-[#566258]">{product.type === "Porcelain" ? t.porcelain : t.ceramic} / {surfaceApplications} / {suitability}</p><p className="mt-6 max-w-2xl text-base leading-7 text-[#585b55]" id="collection-description">{product.description[locale]}</p><section className="mt-12"><p className="eyebrow text-[var(--label)]">{d.technical}</p><dl className="mt-5 grid gap-x-8 border-t border-[#203128]/14 sm:grid-cols-2">{specs.map(([label, specValue]) => <Detail key={label} label={label} value={specValue}/>)}</dl></section><section className="mt-12 border-t border-[#203128]/14 pt-8"><p className="eyebrow text-[var(--label)]">{d.documents}</p><div className="mt-5 divide-y divide-[#203128]/14 border-y border-[#203128]/14">{documents.map(([title, status]) => <div className="flex items-center justify-between gap-6 py-4" key={title}><p className="text-sm text-[#303a31]">{title}</p><p className="text-[.64rem] font-bold uppercase tracking-[.1em] text-[var(--label)]">{status === "pending" ? d.documentPending : d.request}</p></div>)}</div></section><section className="mt-12 border-t border-[#203128]/14 pt-8"><p className="eyebrow text-[var(--label)]">{d.sample}</p><p className="mt-4 max-w-xl text-sm leading-6 text-[#585b55]">{d.sampleText}</p><button className="mt-7 text-[.72rem] font-bold uppercase tracking-[.12em] underline underline-offset-7 transition-opacity hover:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-5 focus-visible:outline-[#314438]" onClick={() => contact(`${d.sampleInquiry} — ${product.name}`)} type="button">{d.sampleButton} ↗</button></section>{related.length > 0 && <section className="mt-12 border-t border-[#203128]/14 pt-8"><p className="eyebrow text-[var(--label)]">{d.related}</p><div className="mt-5 grid gap-5 sm:grid-cols-3">{related.map((item) => <button className="group text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#314438]" key={item.slug} onClick={() => { onClose(); window.setTimeout(() => document.getElementById("collections")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50); }} type="button"><div className="relative aspect-[.9] overflow-hidden bg-[#ded9cd]"><SurfaceImage alt={item.name} className="object-cover transition-transform duration-500 group-hover:scale-[1.025]" sizes="(max-width: 639px) 100vw, 20vw" src={item.image}/></div><p className="display mt-3 text-2xl">{item.name}</p></button>)}</div></section>}<button className="button mt-12 bg-[#203128] text-[#f7f5ef] hover:bg-[#314438] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#314438]" onClick={() => contact(`${t.inquiry} — ${product.name}`)} type="button">{t.quote}<span className="arrow">↗</span></button></div></motion.aside></motion.div>, document.body);
}
function Detail({ label, value }: { label: string; value: string }) { return <div><dt className="eyebrow text-[var(--label)]">{label}</dt><dd className="mt-2 text-sm leading-6 text-[#303a31]">{value}</dd></div>; }
function InfoBlock({ text, title }: { text: string; title: string }) { return <div><h3 className="text-[.68rem] font-bold uppercase tracking-[.12em] text-[#203128]">{title}</h3><p className="mt-3 text-sm leading-6 text-[#585b55]">{text}</p></div>; }
