import type { ProductUseCase } from "../lib/products/use-cases";

type Locale = "en" | "sv";

const copy = {
  en: {
    useCases: "Use-case guidance",
    useCasesTitle: "Consider the surface in use.",
    application: "Application",
    format: "Format",
  },
  sv: {
    useCases: "Vägledning om användningsområden",
    useCasesTitle: "Bedöm ytan i användning.",
    application: "Användning",
    format: "Format",
  },
} as const;

export function ProductApplicationUseCases({ locale, useCases }: { locale: Locale; useCases: ProductUseCase[] }) {
  const t = copy[locale];
  return <section className="gradient-mineral py-20 md:py-28"><div className="container"><div className="grid gap-8 md:grid-cols-[.62fr_1.38fr]"><p className="eyebrow pt-2 text-[var(--label)]">{t.useCases}</p><h2 className="display text-5xl leading-[.94] sm:text-6xl">{t.useCasesTitle}</h2></div><div className="mt-12 grid gap-7 md:grid-cols-2">{useCases.map((useCase) => <article className="border-t border-[#202420]/18 pt-6" key={useCase.id}><div className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-2"><h3 className="display text-3xl leading-none sm:text-4xl">{locale === "sv" ? useCase.titleSv : useCase.titleEn}</h3><p className="text-[.68rem] font-bold uppercase tracking-[.12em] text-[#566258]">{useCase.sizeLabel}</p></div><dl className="mt-5 grid grid-cols-2 border-t border-[#202420]/14"><div className="pt-4"><dt className="eyebrow text-[var(--label)]">{t.application}</dt><dd className="mt-2 text-sm text-[#303a31]">{locale === "sv" ? useCase.applicationSv : useCase.applicationEn}</dd></div><div className="pt-4"><dt className="eyebrow text-[var(--label)]">{t.format}</dt><dd className="mt-2 text-sm text-[#303a31]">{useCase.sizeLabel}</dd></div></dl><p className="mt-5 max-w-xl text-sm leading-6 text-[#585b55]">{locale === "sv" ? useCase.descriptionSv : useCase.descriptionEn}</p></article>)}</div></div></section>;
}
