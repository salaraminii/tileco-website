import Link from "next/link";
import type { TileProduct } from "../data/tile-products";
import { architecturalCollections, productsForArchitecturalCollection, type ArchitecturalCollection } from "../lib/products/collections";
import { getProductFamilies } from "../lib/products/families";
import { localePath } from "../lib/locale-routes";
import { SurfaceImage } from "./surface-image";

type Locale = "en" | "sv";

const copy = {
  en: { label: "Collections", title: "Surface directions for projects with a clear point of view.", intro: "TileCo collections are a concise way to begin material selection. Each direction is drawn from the current public catalogue and can be specified further with our team.", explore: "Explore collection", count: "surfaces available", families: "Available families", sizes: "Formats in this collection", applications: "Relevant applications", sample: "Request a project sample", quote: "Request a quote", back: "All collections", noProducts: "This collection is being prepared for specification. Please contact us for current availability." },
  sv: { label: "Kollektioner", title: "Ytriktningar för projekt med en tydlig idé.", intro: "TileCos kollektioner är ett koncentrerat sätt att börja materialvalet. Varje riktning hämtas från den aktuella publika katalogen och kan preciseras vidare tillsammans med vårt team.", explore: "Utforska kollektion", count: "tillgängliga ytor", families: "Tillgängliga familjer", sizes: "Format i kollektionen", applications: "Relevanta användningsområden", sample: "Begär projektprov", quote: "Begär offert", back: "Alla kollektioner", noProducts: "Kollektionen förbereds för specifikation. Kontakta oss för aktuell tillgänglighet." },
} as const;

export function CollectionsPage({ locale, products }: { locale: Locale; products: TileProduct[] }) {
  const t = copy[locale];
  return <main className="pt-24">
    <section className="surface-light py-20 md:py-28"><div className="container grid gap-8 md:grid-cols-[.62fr_1.38fr]"><p className="eyebrow pt-3 text-[var(--label)]">{t.label}</p><div><h1 className="display max-w-5xl text-5xl leading-[.92] sm:text-6xl lg:text-7xl">{t.title}</h1><p className="mt-8 max-w-2xl text-lg leading-8 text-[#585b55]">{t.intro}</p></div></div></section>
    <section className="container py-16 md:py-24"><div className="grid gap-12 lg:grid-cols-2 lg:gap-x-8 lg:gap-y-20">{architecturalCollections.map((collection) => <CollectionCard collection={collection} key={collection.slug} locale={locale} products={products}/>)}</div></section>
  </main>;
}

function CollectionCard({ collection, locale, products }: { collection: ArchitecturalCollection; locale: Locale; products: TileProduct[] }) {
  const t = copy[locale], items = productsForArchitecturalCollection(collection, products), content = collection.copy[locale];
  return <article className="group border-t border-[#202420]/18 pt-4"><Link className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-5 focus-visible:outline-[#314438]" href={localePath(locale, `/collections/${collection.slug}`)}><div className="relative aspect-[1.22] overflow-hidden bg-[#d8d3c6]"><SurfaceImage alt={content.imageAlt} className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025] motion-reduce:transition-none" sizes="(max-width: 1023px) calc(100vw - 2.5rem), 46vw" src={collection.image}/></div><div className="mt-6 flex items-start justify-between gap-5"><div><h2 className="display text-4xl leading-[.94] sm:text-5xl">{content.name}</h2><p className="mt-4 max-w-md text-base leading-7 text-[#585b55]">{content.short}</p></div><span className="eyebrow shrink-0 text-[var(--label)]">{items.length} {t.count}</span></div><p className="mt-6 inline-flex min-h-11 items-center text-[.68rem] font-bold uppercase tracking-[.12em] underline underline-offset-6">{t.explore}<span aria-hidden="true" className="ml-2 transition-transform group-hover:translate-x-1 motion-reduce:transition-none">↗</span></p></Link></article>;
}

export function CollectionDetailPage({ collection, locale, products }: { collection: ArchitecturalCollection; locale: Locale; products: TileProduct[] }) {
  const t = copy[locale], content = collection.copy[locale], collectionProducts = productsForArchitecturalCollection(collection, products), families = getProductFamilies(collectionProducts);
  const sizes = [...new Set(collectionProducts.map((item) => item.marketingSize).filter((value) => value !== "Not confirmed"))];
  const applications = [...new Set(collectionProducts.flatMap((item) => item.applications))];
  const sampleHref = `${localePath(locale, "/request-sample")}?collection=${encodeURIComponent(collection.slug)}`;
  return <main className="pt-24">
    <section className="container py-8"><Link className="inline-flex min-h-11 items-center text-[.7rem] font-bold uppercase tracking-[.12em] underline underline-offset-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-5" href={localePath(locale, "/collections")}>← {t.back}</Link></section>
    <section className="container grid gap-10 pb-20 lg:grid-cols-[1.15fr_.85fr] lg:items-end lg:pb-28"><div className="relative aspect-[1.24] overflow-hidden bg-[#d8d3c6]"><SurfaceImage alt={content.imageAlt} className="object-cover" priority sizes="(max-width: 1023px) calc(100vw - 2.5rem), 60vw" src={collection.image}/></div><div className="lg:pb-4 lg:pl-10"><p className="eyebrow text-[var(--label)]">{t.label}</p><h1 className="display mt-5 text-5xl leading-[.9] sm:text-6xl lg:text-7xl">{content.name}</h1><p className="mt-7 max-w-lg text-lg leading-8 text-[#585b55]">{content.description}</p><div className="mt-9 flex flex-wrap gap-3"><Link className="button button-dark" href={sampleHref}>{t.sample}<span aria-hidden="true" className="arrow">↗</span></Link><Link className="button border border-[#202420]/40" href={localePath(locale, "/request-quote")}>{t.quote}<span aria-hidden="true" className="arrow">↗</span></Link></div></div></section>
    <section className="surface-light py-16 md:py-24"><div className="container grid gap-10 md:grid-cols-[.62fr_1.38fr]"><p className="eyebrow pt-2 text-[var(--label)]">{t.families}</p><div>{families.length ? <div className="grid border-t border-[#202420]/18 sm:grid-cols-2">{families.map((family) => <Link className="group border-b border-[#202420]/18 py-6 sm:pr-8" href={localePath(locale, `/products/${family.representative.slug}`)} key={family.key}><h2 className="display text-3xl leading-none">{family.representative.collection}</h2><p className="mt-3 text-sm leading-6 text-[#585b55]">{family.members.length} {t.count}</p><span className="mt-5 inline-flex text-[.68rem] font-bold uppercase tracking-[.12em] underline underline-offset-5">{family.representative.variant ?? family.representative.marketingSize} ↗</span></Link>)}</div> : <p className="text-lg leading-8 text-[#585b55]">{t.noProducts}</p>}</div></div></section>
    <section className="container grid gap-10 py-16 md:grid-cols-[.62fr_1.38fr] md:py-24"><p className="eyebrow pt-2 text-[var(--label)]">{t.applications}</p><div className="grid gap-8 border-t border-[#202420]/18 pt-6 sm:grid-cols-2"><Fact label={t.sizes} values={sizes}/><Fact label={t.applications} values={applications}/></div></section>
  </main>;
}

function Fact({ label, values }: { label: string; values: string[] }) { return <div><p className="eyebrow text-[var(--label)]">{label}</p><p className="mt-4 text-base leading-7 text-[#303a31]">{values.length ? values.join(" · ") : "—"}</p></div>; }
