import NextLink from "next/link";
import { type ComponentProps, type ReactNode } from "react";
import { type Locale } from "../data/products";
import { SurfaceImage } from "./surface-image";
import { ContactSection } from "./contact-section";
import { ContactTeamSection } from "./contact-team-section";
import type { PublicTeamMember } from "../lib/cms/public";
import type { PublicContentBlock } from "../lib/cms/content";
import type { TileProduct } from "../data/tile-products";
import { getProductFamilies } from "../lib/products/families";
import { localePath } from "../lib/locale-routes";
import { collectionCardImage } from "../lib/products/card-image";

// Legacy page copy still constructs a locale prefix. English is public at the
// root, so normalize only that prefix while keeping Swedish routes intact.
function Link({ href, ...props }: ComponentProps<typeof NextLink>) {
  const publicHref = typeof href === "string" && href.startsWith("/en/") ? href.slice(3) : href;
  return <NextLink href={publicHref} {...props}/>;
}
const images = [
  "/images/application-bathroom.webp",
  "/images/application-kitchen.webp",
  "/images/application-hospitality.webp",
  "/images/application-outdoor.webp",
];

const ui = {
  en: {
    quote: "Request pricing",
    apps: "Applications",
    about: "About TileCo",
    buyers: "For buyers",
    contact: "Contact",
    appTitle: "Surfaces for the way spaces are used.",
    aboutTitle: "A sourcing partner for architectural surfaces.",
    buyerTitle: "Built for professional procurement.",
    contactTitle: "Start a professional conversation.",
  },
  sv: {
    quote: "Begär pris",
    apps: "Användningsområden",
    about: "Om TileCo",
    buyers: "För inköpare",
    contact: "Kontakt",
    appTitle: "Ytor för hur rum används.",
    aboutTitle: "En sourcingpartner för arkitektoniska ytor.",
    buyerTitle: "Utformat för professionella inköp.",
    contactTitle: "Starta en professionell dialog.",
  },
};

function Shell({ compact = false, label, title, children }: { compact?: boolean; locale: Locale; label: string; title: string; children: ReactNode }) {
  return <main className={`pt-24 ${compact ? "about-shell" : ""}`}><section className={`surface-light ${compact ? "py-16 md:py-22" : "py-20 md:py-30"}`}><div className="container grid gap-8 md:grid-cols-[.62fr_1.38fr]"><p className="eyebrow pt-3 text-[#76776f]">{label}</p><h1 className="display max-w-4xl text-5xl leading-[.92] sm:text-6xl lg:text-7xl">{title}</h1></div></section>{children}</main>;
}

const applicationGroups = [
  ["floor", "Floor", "Interior floors", "Porcelain surfaces for interior floor applications across professional projects.", "Golvytor", "Porslinsytor för golv i professionella interiörprojekt."],
  ["wall", "Wall", "Interior walls", "Surface options for interior wall applications and architectural finishes.", "Väggytor", "Ytalternativ för innerväggar och arkitektoniska ytbehandlingar."],
  ["outdoor", "Outdoor", "Outdoor", "Outdoor-classified porcelain surfaces for exterior project applications.", "Utomhus", "Porslinsytor klassificerade för utomhusprojekt."],
  ["stair", "Stair", "Stair", "Purpose-specific stair and U-stair surface options where available.", "Trappa", "Särskilda ytformat för trappor och U-trappor där de finns."],
  ["pool", "Pool", "Pool / wet areas", "Surfaces explicitly classified for pool or wet-area applications.", "Pool / våtutrymmen", "Ytor som uttryckligen är klassificerade för pool eller våtutrymmen."],
] as const;

export function ApplicationsPage({ locale, products, selectedUse }: { locale: Locale; products: TileProduct[]; selectedUse?: string }) {
  const t = ui[locale];
  const active = applicationGroups.find(([key]) => key === selectedUse);
  const activeProducts = active ? products.filter((product) => product.applications.some((value) => value.toLowerCase() === active[1].toLowerCase())) : [];
  const families = getProductFamilies(activeProducts);
  return <Shell locale={locale} label={t.apps} title={locale === "en" ? "Browse by application." : "Utforska efter användning."}><section className="container py-14 md:py-20"><div className="grid gap-6 md:grid-cols-2">{applicationGroups.map(([key, application, enName, enDescription, svName, svDescription], index) => { const matches = products.filter((product) => product.applications.some((value) => value.toLowerCase() === application.toLowerCase())); const image = matches[0] ? collectionCardImage(matches[0]) : images[index % images.length]; const name = locale === "en" ? enName : svName; return <Link className="group relative flex min-h-[19rem] overflow-hidden bg-[#29382e] p-7 text-[#f7f5ef] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-5 focus-visible:outline-[#314438] sm:p-9" href={`${localePath(locale, "/applications")}?use=${key}`} key={key}><SurfaceImage alt={`${name} TileCo surface`} className="object-cover opacity-80 transition-transform duration-700 group-hover:scale-[1.015] motion-reduce:transition-none" sizes="(max-width: 767px) calc(100vw - 2.5rem), 50vw" src={image}/><div className="absolute inset-0 bg-gradient-to-t from-[#172119]/90 via-[#172119]/35 to-transparent"/><div className="relative z-10 mt-auto"><p className="eyebrow text-[#f2eee4]/80">{matches.length} {locale === "en" ? "surface options" : "ytalternativ"}</p><h2 className="display mt-3 text-4xl leading-[.92] sm:text-5xl">{name}</h2><p className="mt-4 max-w-md text-sm leading-6 text-[#f7f5ef]/90">{locale === "en" ? enDescription : svDescription}</p><span className="mt-5 inline-flex min-h-11 items-center border-b border-[#f7f5ef]/70 pb-1 text-[.68rem] font-bold uppercase tracking-[.12em]">{locale === "en" ? "View surfaces" : "Visa ytor"}<span aria-hidden="true" className="ml-2">↗</span></span></div></Link>; })}</div>{active && <div className="mt-14 border-t border-[#202420]/18 pt-8"><p className="eyebrow text-[var(--label)]">{locale === "en" ? active[2] : active[4]}</p><p className="mt-3 text-sm text-[#585b55]">{families.length} {locale === "en" ? "families" : "familjer"} · {activeProducts.length} {locale === "en" ? "surface options" : "ytalternativ"}</p><div className="mt-7 grid gap-8 sm:grid-cols-2 xl:grid-cols-4">{families.map((family) => <Link className="group border-t border-[#202420]/18 pt-4" href={localePath(locale, `/products/${family.representative.slug}`)} key={family.key}><div className="relative aspect-[4/3] overflow-hidden bg-white"><SurfaceImage alt={`${family.representative.collection} TileCo surface`} className="object-contain p-3" sizes="(max-width: 639px) 100vw, 25vw" src={collectionCardImage(family.representative)}/></div><h3 className="display mt-3 text-2xl">{family.representative.collection}</h3><span className="mt-3 inline-flex min-h-11 items-center text-[.68rem] font-bold uppercase tracking-[.12em] underline underline-offset-6">{locale === "en" ? "View product" : "Visa produkt"} ↗</span></Link>)}</div></div>}<div className="mt-14 border-t border-[#202420]/18 pt-8"><p className="eyebrow text-[var(--label)]">{t.apps}</p><p className="mt-3 max-w-xl text-sm leading-6 text-[#585b55]">{locale === "en" ? "Browse the complete catalogue with size, finish, colour and application filters." : "Bläddra i hela katalogen med filter för format, yta, färg och användningsområde."}</p><Link className="mt-4 inline-flex min-h-11 items-center border-b border-[#314438]/70 pb-1 text-[.68rem] font-bold uppercase tracking-[.12em]" href={localePath(locale, "/collections")}>{locale === "en" ? "Explore all collections" : "Utforska alla kollektioner"} ↗</Link></div></section></Shell>;
}

export function AboutPage({ locale, contentBlock }: { locale: Locale; contentBlock?: PublicContentBlock | null }) {
  // Keep the public About page on approved TileCo positioning copy. The CMS
  // block is retained in the route contract for compatibility, but older
  // entries may contain legacy sourcing/manufacturer narrative and must not
  // be rendered publicly here.
  void contentBlock;
  const sv = locale === "sv";
  const whatWeDo = sv
    ? ["Yt- och materialsourcing", "Produkturval", "Projektprissättning", "Provkoordination", "Stöd för teknisk dokumentation", "Leveranssamordning"]
    : ["Surface sourcing", "Product selection", "Project pricing", "Sample coordination", "Technical documentation support", "Supply coordination"];
  const approach = sv ? [["Tydlighet", "Vi gör produkt- och projektinformationen lätt att följa."], ["Produktrelevans", "Vi utgår från rätt yta, format och användning."], ["Teknisk transparens", "Tillgängliga uppgifter granskas för den exakta produkten."], ["Projektsamordning", "Vi samlar krav, prover, priser och leveransdialog."]] : [["Clarity", "We keep product and project information easy to follow."], ["Product relevance", "We start with the right surface, format and application."], ["Technical transparency", "Available information is reviewed for the exact product."], ["Project coordination", "We bring requirements, samples, pricing and supply discussion together."]];
  const process = sv ? [["DEFINIERA", "Förstå användning, format, kvantiteter och projektkrav."], ["VÄLJ", "Identifiera lämpliga yt- och produktalternativ."], ["VERIFIERA", "Granska prover och tillgänglig teknisk information."], ["LEVERERA", "Samordna priser, kvantiteter och leveranskrav."]] : [["DEFINE", "Understand application, formats, quantities and project requirements."], ["SELECT", "Identify suitable surface options."], ["VERIFY", "Review samples and available technical information."], ["SUPPLY", "Coordinate pricing, quantities and supply requirements."]];
  return <Shell compact locale={locale} label={sv ? "Om TileCo" : "About TileCo"} title={sv ? "Arkitektoniska ytor, utvalda kring projektkrav." : "Architectural surfaces, sourced around project requirements."}><section className="container grid gap-10 py-16 md:grid-cols-2 md:py-20"><div className="relative aspect-[1.15] overflow-hidden bg-[#d8d3c6]"><SurfaceImage alt={sv ? "Porslinsyta i en arkitektonisk miljö" : "Porcelain surface in an architectural setting"} className="object-cover" sizes="(max-width: 767px) calc(100vw - 2.5rem), 50vw" src="/images/collections/cento-concrete/primary.webp" /></div><p className="self-end text-lg leading-8 text-[#585b55]">{sv ? "TileCo arbetar med arkitekter, entreprenörer, distributörer och projektköpare för att identifiera och samordna porslins- och keramiska ytor för professionella projekt." : "TileCo works with architects, contractors, distributors and project buyers to identify and coordinate porcelain and ceramic surfaces for professional projects."}</p></section><section className="surface-light py-16 md:py-24"><div className="container grid gap-10 md:grid-cols-[.62fr_1.38fr]"><p className="eyebrow pt-2 text-[var(--label)]">{sv ? "Det vi gör" : "What we do"}</p><ul className="grid gap-3 border-t border-[#202420]/18 pt-4 text-lg leading-8 text-[#303a31] sm:grid-cols-2">{whatWeDo.map((item) => <li className="border-b border-[#202420]/12 pb-3" key={item}>{item}</li>)}</ul></div></section><section className="container py-16 md:py-24"><div className="grid gap-10 md:grid-cols-[.62fr_1.38fr]"><p className="eyebrow pt-2 text-[var(--label)]">{sv ? "Så arbetar vi" : "How we work"}</p><div className="border-t border-[#202420]/18">{process.map(([title, text], index) => <div className="grid gap-4 border-b border-[#202420]/18 py-5 sm:grid-cols-[4rem_1fr]" key={title}><span className="eyebrow text-[var(--label)]">{String(index + 1).padStart(2, "0")}</span><div><h2 className="display text-3xl">{title}</h2><p className="mt-2 text-sm leading-6 text-[#585b55]">{text}</p></div></div>)}</div></div></section><section className="surface-light py-16 md:py-24"><div className="container grid gap-8 md:grid-cols-2"><p className="eyebrow pt-2 text-[var(--label)]">{sv ? "Vårt arbetssätt" : "Our approach"}</p><div className="grid gap-5 border-t border-[#202420]/18">{approach.map(([title, text]) => <div className="border-b border-[#202420]/18 py-5" key={title}><h2 className="display text-3xl">{title}</h2><p className="mt-2 text-sm leading-6 text-[#585b55]">{text}</p></div>)}</div></div></section><section className="container py-16 md:py-20"><div className="grid gap-8 md:grid-cols-[.62fr_1.38fr]"><p className="eyebrow pt-2 text-[var(--label)]">{sv ? "Plats" : "Location"}</p><p className="display text-4xl">Örebro, {sv ? "Sverige" : "Sweden"}</p></div></section><section className="gradient-mineral py-16 md:py-24"><div className="container grid gap-8 md:grid-cols-[.62fr_1.38fr]"><p className="eyebrow pt-2 text-[var(--label)]">{sv ? "Diskutera ett projekt" : "Discuss a project"}</p><div><p className="max-w-xl text-lg leading-8 text-[#303a31]">{sv ? "Dela användning, önskade format, kvantiteter och projektkrav." : "Share your application, preferred formats, quantities and project requirements."}</p><div className="mt-8 flex flex-wrap gap-3"><Link className="button button-dark" href={localePath(locale, "/request-quote")}>{sv ? "Begär pris" : "Request pricing"} ↗</Link><Link className="button border border-[#202420]/35" href={localePath(locale, "/contact")}>{sv ? "Kontakta oss" : "Contact TileCo"} ↗</Link></div></div></div></section></Shell>;
}

type BuyerContent = {
  introduction: string;
  audience: string[];
  servicesTitle: string;
  services: { title: string; description: string }[];
  northTitle: string;
  northCopy: string;
  processTitle: string;
  process: { title: string; description: string }[];
  finalTitle: string;
  viewProducts: string;
};

const buyerContent: Record<Locale, BuyerContent> = {
  en: {
    introduction: "From material selection to commercial delivery.",
    audience: ["Tile wholesalers", "Distributors", "Retailers", "Architects", "Contractors", "Developers", "Hospitality procurement", "Commercial projects"],
    servicesTitle: "A considered supply relationship.",
    services: [
      { title: "Wholesale supply", description: "Selected porcelain and ceramic ranges structured for professional wholesale procurement." },
      { title: "Container orders", description: "Support for consolidated and full-container purchasing based on product mix and destination." },
      { title: "Product selection", description: "Assistance identifying suitable collections, formats and finishes for the intended application." },
      { title: "Samples", description: "Material samples can be arranged for evaluation before commercial orders." },
      { title: "Technical documentation", description: "Available product specifications and relevant technical documentation can be supplied during product evaluation." },
      { title: "Quality control", description: "Order requirements and applicable quality checks can be coordinated with the supplier." },
      { title: "Packaging", description: "Packaging requirements can be discussed according to product, order format and destination." },
      { title: "Private label / OEM", description: "Private-label and OEM options may be available on request, subject to product and supplier." },
      { title: "Logistics to Northern Europe", description: "Logistics coordination can be discussed around the selected products and agreed destination." },
      { title: "Commercial project supply", description: "Support for specified commercial projects can be discussed based on project requirements." },
      { title: "Long-term distribution partnerships", description: "We welcome conversations about considered, long-term distribution relationships." },
    ],
    northTitle: "Prepared for Northern European procurement.",
    northCopy: "For buyers serving Northern European markets, product suitability, clear documentation and coordinated delivery are essential. TileCo helps structure the material conversation around those practical requirements, from the first selection through logistics coordination and potential long-term supply relationships.",
    processTitle: "A direct procurement process.",
    process: [
      { title: "Requirements", description: "Share market, project, application, sizes and approximate quantities." },
      { title: "Product Selection", description: "Identify suitable porcelain or ceramic collections." },
      { title: "Samples & Technical Review", description: "Review samples, finishes, formats and available technical information." },
      { title: "Quotation", description: "Prepare a commercial quotation based on selected products, quantities and destination." },
      { title: "Production & Quality Coordination", description: "Coordinate order requirements and applicable quality checks with the supplier." },
      { title: "Shipping & Documentation", description: "Prepare the relevant commercial/shipping documentation and coordinate logistics." },
      { title: "Delivery", description: "Coordinate shipment toward the agreed destination." },
    ],
    finalTitle: "Let’s specify something lasting.",
    viewProducts: "View products",
  },
  sv: {
    introduction: "Från materialval till kommersiell leverans.",
    audience: ["Kakel- och klinkergrossister", "Distributörer", "Återförsäljare", "Arkitekter", "Entreprenörer", "Byggherrar", "Inköp för hotell och restaurang", "Kommersiella projekt"],
    servicesTitle: "Ett genomtänkt leveranssamarbete.",
    services: [
      { title: "Grossistleveranser", description: "Utvalda sortiment av porslin och keramik strukturerade för professionella grossistinköp." },
      { title: "Containerbeställningar", description: "Stöd för samlastade och fulla containerbeställningar utifrån produktmix och destination." },
      { title: "Produkturval", description: "Hjälp att identifiera lämpliga kollektioner, format och ytbehandlingar för den avsedda användningen." },
      { title: "Prover", description: "Materialprover kan ordnas för utvärdering före kommersiella beställningar." },
      { title: "Teknisk dokumentation", description: "Tillgängliga produktspecifikationer och relevant teknisk dokumentation kan tillhandahållas under produktutvärderingen." },
      { title: "Kvalitetskontroll", description: "Orderkrav och tillämpliga kvalitetskontroller kan samordnas med leverantören." },
      { title: "Emballage", description: "Emballagekrav kan diskuteras utifrån produkt, orderupplägg och destination." },
      { title: "Private label / OEM", description: "Möjligheter till egna varumärken och OEM kan finnas på begäran, beroende på produkt och leverantör." },
      { title: "Logistik till norra Europa", description: "Logistiksamordning kan diskuteras utifrån valda produkter och överenskommen destination." },
      { title: "Leveranser till kommersiella projekt", description: "Stöd för specificerade kommersiella projekt kan diskuteras utifrån projektets krav." },
      { title: "Långsiktiga distributionssamarbeten", description: "Vi välkomnar samtal om genomtänkta och långsiktiga distributionssamarbeten." },
    ],
    northTitle: "Anpassat för inköp i norra Europa.",
    northCopy: "För köpare som verkar på nord- och nordeuropeiska marknader är produktlämplighet, tydlig dokumentation och samordnad leverans avgörande. TileCo hjälper till att strukturera materialsamtalet kring dessa praktiska krav — från det första urvalet till logistiksamordning och möjliga långsiktiga leveransrelationer.",
    processTitle: "En direkt inköpsprocess.",
    process: [
      { title: "Kravbild", description: "Dela marknad, projekt, användning, format och ungefärliga kvantiteter." },
      { title: "Produkturval", description: "Identifiera lämpliga kollektioner av porslin eller keramik." },
      { title: "Prover & teknisk granskning", description: "Granska prover, ytbehandlingar, format och tillgänglig teknisk information." },
      { title: "Offert", description: "Ta fram en kommersiell offert utifrån valda produkter, kvantiteter och destination." },
      { title: "Produktions- & kvalitetssamordning", description: "Samordna orderkrav och tillämpliga kvalitetskontroller med leverantören." },
      { title: "Frakt & dokumentation", description: "Förbereda relevant kommersiell frakt- och leveransdokumentation samt samordna logistik." },
      { title: "Leverans", description: "Samordna leverans mot överenskommen destination." },
    ],
    finalTitle: "Låt oss specificera något hållbart.",
    viewProducts: "Visa produkter",
  },
};

export function BuyersPage({ locale, contentBlock }: { locale: Locale; contentBlock?: PublicContentBlock | null }) {
  const t = ui[locale];
  const content = buyerContent[locale];
  const introLabel = contentBlock?.eyebrow || (locale === "en" ? "For professional buyers" : "För professionella inköpare"), introTitle = contentBlock?.heading || content.introduction, introBody = contentBlock?.body || (locale === "en" ? "TileCo supports professional buyers sourcing porcelain and ceramic surfaces for wholesale, project and distribution requirements." : "TileCo stödjer professionella inköpare som söker porslins- och keramikytor för grossistverksamhet, projekt och distribution.");
  return <Shell locale={locale} label={t.buyers} title={t.buyerTitle}>
    <section className="container grid gap-12 py-20 md:grid-cols-[.72fr_1.28fr] md:py-28">
      <p className="eyebrow pt-2 text-[#76776f]">01 — {introLabel}</p>
      <div><h2 className="display max-w-3xl text-4xl leading-[.98] sm:text-5xl">{introTitle}</h2><p className="mt-8 max-w-2xl text-lg leading-8 text-[#585b55]">{introBody}</p><ul className="mt-10 flex max-w-3xl flex-wrap gap-x-5 gap-y-3 border-t border-[#202420]/20 pt-6 text-sm text-[#585b55]">{content.audience.map((item) => <li key={item}>{item}</li>)}</ul></div>
    </section>
    <section className="container pb-20 md:pb-28"><div className="relative aspect-[1.55] overflow-hidden"><SurfaceImage alt={locale === "en" ? "Large-format porcelain in a hospitality interior" : "Storformatsporslin i en hotellmiljö"} className="object-cover" sizes="(max-width: 768px) 100vw, 88vw" src="/images/application-hospitality.webp" /></div></section>
    <section className="surface-dark py-20 text-[#f3f2ed] md:py-28"><div className="container"><div className="grid gap-7 pb-12 md:grid-cols-[.72fr_1.28fr]"><p className="eyebrow pt-2 text-white/55">02 — {locale === "en" ? "Capabilities" : "Kapacitet"}</p><h2 className="display max-w-3xl text-4xl leading-[.98] sm:text-5xl">{content.servicesTitle}</h2></div><div className="border-t border-white/20">{content.services.map((item, index) => <article className="grid gap-4 border-b border-white/20 py-7 sm:grid-cols-[4.5rem_minmax(11rem,.8fr)_1.2fr] sm:gap-7 md:py-9" key={item.title}><p className="eyebrow text-white/50">{String(index + 1).padStart(2, "0")}</p><h3 className="display text-2xl leading-none sm:text-3xl">{item.title}</h3><p className="max-w-xl text-sm leading-6 text-white/70">{item.description}</p></article>)}</div></div></section>
    <section className="container grid gap-10 py-20 md:grid-cols-[1.05fr_.95fr] md:py-28"><div className="relative aspect-[1.02] overflow-hidden"><SurfaceImage alt={locale === "en" ? "Tiled outdoor architectural terrace" : "Kaklad arkitektonisk uteterrass"} className="object-cover" sizes="(max-width: 768px) 100vw, 50vw" src="/images/application-outdoor.webp" /></div><div className="self-center md:px-8"><p className="eyebrow text-[#76776f]">03 — {locale === "en" ? "Northern Europe" : "Norra Europa"}</p><h2 className="display mt-6 text-4xl leading-[.98] sm:text-5xl">{content.northTitle}</h2><p className="mt-7 text-lg leading-8 text-[#585b55]">{content.northCopy}</p></div></section>
    <section className="surface-light py-20 md:py-28"><div className="container grid gap-10 md:grid-cols-[.72fr_1.28fr]"><div><p className="eyebrow text-[#76776f]">04 — {locale === "en" ? "Process" : "Process"}</p><h2 className="display mt-6 max-w-sm text-4xl leading-[.98] sm:text-5xl">{content.processTitle}</h2></div><ol className="border-t border-[#202420]/20">{content.process.map((item, index) => <li className="grid gap-3 border-b border-[#202420]/20 py-6 sm:grid-cols-[4.5rem_1fr_1.25fr] sm:gap-6" key={item.title}><p className="eyebrow text-[#76776f]">{String(index + 1).padStart(2, "0")}</p><h3 className="display text-2xl leading-none">{item.title}</h3><p className="text-sm leading-6 text-[#585b55]">{item.description}</p></li>)}</ol></div></section>
    <section className="container py-20 md:py-28"><div className="relative overflow-hidden bg-[#202420] px-7 py-14 text-[#f3f2ed] sm:px-12 md:px-18 md:py-20"><div className="relative z-10 max-w-3xl"><p className="eyebrow text-white/50">05 — {locale === "en" ? "Start a specification" : "Starta en specifikation"}</p><h2 className="display mt-6 text-5xl leading-[.92] sm:text-6xl">{content.finalTitle}</h2><div className="mt-10 flex flex-wrap gap-4"><Link className="button bg-[#f3f2ed] text-[#202420] hover:bg-white" href={`/${locale}/request-quote`}>{t.quote}</Link><Link className="button border border-white/40 text-white hover:border-white" href={`/${locale}/products`}>{content.viewProducts}</Link></div></div><div className="absolute inset-y-0 right-0 hidden w-[42%] opacity-45 md:block"><SurfaceImage alt="" aria-hidden className="object-cover" sizes="40vw" src="/images/application-bathroom.webp" /></div></div></section>
  </Shell>;
}

export function ContactPage({ locale, contentBlock, members }: { locale: Locale; contentBlock?: PublicContentBlock | null; members: PublicTeamMember[] }) {
  return <main className="pt-24"><section className="relative isolate min-h-[18rem] overflow-hidden bg-[#203128] px-6 py-20 text-[#f7f5ef] sm:px-10 md:min-h-[20rem] md:py-24"><div className="absolute inset-0 -z-10 opacity-20"><img alt="" aria-hidden="true" className="h-full w-full object-cover grayscale" src="/images/collections/norr-travertine/primary.webp" /></div><div className="absolute inset-0 -z-10 bg-[#203128]/75" /><div className="container"><p className="eyebrow text-[#dbe4d5]/70">{locale === "sv" ? "Kontakt" : "Contact"}</p><h1 className="display mt-5 max-w-3xl text-6xl leading-[.9] sm:text-7xl">{locale === "sv" ? "Kontakta oss" : "Contact us"}</h1><p className="mt-6 text-sm uppercase tracking-[.12em] text-[#dbe4d5]/70">{locale === "sv" ? "Hem → Kontakt" : "Home → Contact"}</p></div></section><ContactTeamSection locale={locale} members={members}/><ContactSection locale={locale} contentBlock={contentBlock} /></main>;
}
