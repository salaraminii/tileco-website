import type { ProductApplicationImage } from "../data/tile-products";
import type { ProductUseCase } from "../lib/products/use-cases";
import { ProductImageViewer } from "./product-image-viewer";

type Locale = "en" | "sv";

const copy = {
  en: {
    label: "Application inspiration",
    title: "See the surface in context.",
    fallback: "Application inspiration will be added soon.",
    fallbackDetail: "Use-case guidance remains available while project imagery is being prepared.",
    verified: "Verified application image",
    family: "Family application reference",
    inspiration: "Application inspiration",
    useCases: "Use-case guidance",
    useCasesTitle: "Consider the surface in use.",
    application: "Application",
    format: "Format",
  },
  sv: {
    label: "Applikationsinspiration",
    title: "Se ytan i sitt sammanhang.",
    fallback: "Applikationsinspiration tillkommer snart.",
    fallbackDetail: "Vägledning om användningsområden finns tillgänglig medan projektbilder förbereds.",
    verified: "Verifierad applikationsbild",
    family: "Applikationsreferens för produktfamiljen",
    inspiration: "Applikationsinspiration",
    useCases: "Vägledning om användningsområden",
    useCasesTitle: "Bedöm ytan i användning.",
    application: "Användning",
    format: "Format",
  },
} as const;

export function ProductApplicationImages({ applicationImages = [], locale, productName }: { applicationImages?: ProductApplicationImage[]; locale: Locale; productName: string }) {
  const t = copy[locale];
  const images = applicationImages.filter((image, index, all) => Boolean(image.url) && all.findIndex((candidate) => candidate.url === image.url) === index).slice(0, 2);

  return <section className="surface-light py-20 md:py-28"><div className="container"><div className="grid gap-8 md:grid-cols-[.62fr_1.38fr]"><p className="eyebrow pt-2 text-[var(--label)]">{t.label}</p><h2 className="display text-5xl leading-[.94] sm:text-6xl">{t.title}</h2></div>{images.length ? <div className="mt-12 grid gap-7 md:grid-cols-2">{images.map((image, index) => { const sourceLabel = image.source === "verified_sku" ? t.verified : image.source === "verified_family" ? t.family : t.inspiration; const alt = `${productName} — ${sourceLabel.toLowerCase()} ${index + 1}`; return <article className="border-t border-[#202420]/18 pt-4" key={`${image.role}-${image.url}`}><ProductImageViewer alt={alt} imageQuality="high" isLowResolution={false} primary={image.url} sizes="(max-width: 767px) calc(100vw - 2.5rem), 50vw"/><p className="eyebrow mt-5 text-[var(--label)]">{sourceLabel}</p></article>; })}</div> : <div className="mt-12 border-y border-[#202420]/18 py-9 md:grid md:grid-cols-[.62fr_1.38fr] md:gap-10"><p className="eyebrow text-[var(--label)]">TileCo</p><div><p className="text-lg leading-8 text-[#303a31]">{t.fallback}</p><p className="mt-3 max-w-xl text-sm leading-6 text-[#585b55]">{t.fallbackDetail}</p></div></div>}</div></section>;
}

export function ProductApplicationUseCases({ locale, useCases }: { locale: Locale; useCases: ProductUseCase[] }) {
  const t = copy[locale];
  return <section className="gradient-mineral py-20 md:py-28"><div className="container"><div className="grid gap-8 md:grid-cols-[.62fr_1.38fr]"><p className="eyebrow pt-2 text-[var(--label)]">{t.useCases}</p><h2 className="display text-5xl leading-[.94] sm:text-6xl">{t.useCasesTitle}</h2></div><div className="mt-12 grid gap-7 md:grid-cols-2">{useCases.map((useCase) => <article className="border-t border-[#202420]/18 pt-6" key={useCase.id}><div className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-2"><h3 className="display text-3xl leading-none sm:text-4xl">{locale === "sv" ? useCase.titleSv : useCase.titleEn}</h3><p className="text-[.68rem] font-bold uppercase tracking-[.12em] text-[#566258]">{useCase.sizeLabel}</p></div><dl className="mt-5 grid grid-cols-2 border-t border-[#202420]/14"><div className="pt-4"><dt className="eyebrow text-[var(--label)]">{t.application}</dt><dd className="mt-2 text-sm text-[#303a31]">{locale === "sv" ? useCase.applicationSv : useCase.applicationEn}</dd></div><div className="pt-4"><dt className="eyebrow text-[var(--label)]">{t.format}</dt><dd className="mt-2 text-sm text-[#303a31]">{useCase.sizeLabel}</dd></div></dl><p className="mt-5 max-w-xl text-sm leading-6 text-[#585b55]">{locale === "sv" ? useCase.descriptionSv : useCase.descriptionEn}</p></article>)}</div></div></section>;
}
