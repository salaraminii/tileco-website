import Link from "next/link";
import { SurfaceImage } from "./surface-image";
import type { PublicContentBlock } from "../lib/cms/content";

type Locale = "en" | "sv";

const copy = {
  en: {
    buyersLabel: "For professional buyers",
    buyersTitle: "Built around professional procurement.",
    buyersText:
      "From product selection and samples to technical documentation, commercial coordination and shipment planning, TileCo is structured around the needs of professional buyers.",
    capabilities: [
      ["01", "Product selection", "Focused surface selection by format, finish and application."],
      ["02", "Samples", "Product samples coordinated before commercial purchasing."],
      ["03", "Technical documentation", "Specifications and available documentation prepared for professional review."],
      ["04", "Commercial orders", "Support for project quantities and container-based purchasing."],
      ["05", "Packing & logistics", "Packing, pallet and shipment requirements coordinated by destination."],
      ["06", "Project coordination", "Commercial and product requirements aligned throughout the order process."],
    ],
    inspirationLabel: "Architectural inspiration",
    inspirationTitle: "Surfaces that extend beyond the room.",
    inspirationAlt: "Large-format porcelain flooring and wall surfaces in a refined architectural lobby",
    processLabel: "Purchasing process",
    processTitle: "A direct, considered way to buy.",
    steps: [
      ["01", "Brief", "Share your market, project or showroom requirements."],
      ["02", "Specify", "Select suitable products, formats and technical requirements."],
      ["03", "Sample & confirm", "Review samples, quantities and commercial details."],
      ["04", "Coordinate delivery", "Confirm packing, shipment planning and destination requirements."],
    ],
    ctaLabel: "Start a conversation",
    ctaTitle: "Planning a project or wholesale order?",
    ctaText:
      "Tell us what you are sourcing and we’ll help identify suitable surfaces, formats and commercial options.",
    quote: "Request a quote",
    sample: "Request a sample",
  },
  sv: {
    buyersLabel: "För professionella köpare",
    buyersTitle: "Utformat för professionella inköp.",
    buyersText:
      "Från produkturval och prover till teknisk dokumentation, kommersiell samordning och leveransplanering är TileCo utformat kring professionella köpares behov.",
    capabilities: [
      ["01", "Produkturval", "Fokuserat ytval utifrån format, yta och användning."],
      ["02", "Prover", "Produktprover samordnas före kommersiella inköp."],
      ["03", "Teknisk dokumentation", "Specifikationer och tillgänglig dokumentation förbereds för professionell granskning."],
      ["04", "Kommersiella order", "Stöd för projektmängder och containerbaserade inköp."],
      ["05", "Förpackning & logistik", "Krav på förpackning, pall och leverans samordnas utifrån destination."],
      ["06", "Projektsamordning", "Kommersiella krav och produktkrav samordnas genom hela orderprocessen."],
    ],
    inspirationLabel: "Arkitektonisk inspiration",
    inspirationTitle: "Ytor som sträcker sig bortom rummet.",
    inspirationAlt: "Storformatsporslin på golv och väggar i en förfinad arkitektonisk lobby",
    processLabel: "Inköpsprocess",
    processTitle: "Ett tydligt och genomtänkt sätt att köpa.",
    steps: [
      ["01", "Underlag", "Dela krav för er marknad, ert projekt eller showroom."],
      ["02", "Specificera", "Välj lämpliga produkter, format och tekniska krav."],
      ["03", "Prov & bekräfta", "Granska prover, mängder och kommersiella detaljer."],
      ["04", "Samordna leverans", "Bekräfta förpackning, leveransplanering och destinationskrav."],
    ],
    ctaLabel: "Starta en dialog",
    ctaTitle: "Planerar ni ett projekt eller en grossistorder?",
    ctaText:
      "Berätta vad ni söker så hjälper vi er att identifiera lämpliga ytor, format och kommersiella alternativ.",
    quote: "Begär offert",
    sample: "Begär prov",
  },
} as const;

export function ProfessionalBuyersSection({ locale, contentBlock }: { locale: Locale; contentBlock?: PublicContentBlock | null }) {
  const t = copy[locale], label = contentBlock?.eyebrow || t.buyersLabel, title = contentBlock?.heading || t.buyersTitle, text = contentBlock?.body || t.buyersText;

  return (
    <section className="surface-dark py-20 text-[#f7f5ef] md:py-[clamp(6.25rem,9vw,8.75rem)]" id="buyers">
      <div className="container">
        <div className="grid gap-9 lg:grid-cols-[.62fr_1.38fr] lg:gap-14">
          <p className="eyebrow pt-2 text-[#dce4d7]/68">{label}</p>
          <div>
            <h2 className="display max-w-4xl text-5xl leading-[.94] sm:text-6xl lg:text-7xl">{title}</h2>
            <p className="mt-7 max-w-2xl text-base leading-7 text-[#f7f5ef]/78 sm:text-lg sm:leading-8">{text}</p>
          </div>
        </div>
        <div className="mt-14 grid border-t border-white/18 sm:grid-cols-2 lg:mt-18 lg:grid-cols-3">
          {t.capabilities.map(([number, title, text]) => (
            <article className="border-b border-white/18 py-8 sm:border-r sm:px-8 sm:even:border-r-0 lg:border-r lg:px-9 lg:[&:nth-child(3n)]:border-r-0" key={number}>
              <p className="eyebrow text-[#dce4d7]/60">{number}</p>
              <h3 className="mt-5 text-[.72rem] font-bold uppercase tracking-[.12em] text-[#f7f5ef]">{title}</h3>
              <p className="mt-4 max-w-sm text-sm leading-6 text-[#f7f5ef]/70">{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ArchitecturalInspirationSection({ locale, contentBlock }: { locale: Locale; contentBlock?: PublicContentBlock | null }) {
  const t = copy[locale], label = contentBlock?.eyebrow || t.inspirationLabel, title = contentBlock?.heading || t.inspirationTitle, image = contentBlock?.imageUrl || "/images/tile-lobby-hero.webp";

  return (
    <section className="surface-light py-16 md:py-[clamp(6.25rem,9vw,8.75rem)]">
      <div className="mx-auto w-[88vw] max-w-[1500px]">
        <div className="relative aspect-[4/5] min-h-[30rem] overflow-hidden bg-[#d8d3c6] sm:aspect-[16/10] sm:min-h-0">
          <SurfaceImage alt={t.inspirationAlt} className="object-cover object-center" sizes="(max-width: 639px) 88vw, 88vw" src={image} />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#101711]/82 via-[#101711]/30 to-transparent px-7 pb-8 pt-36 text-[#f7f5ef] md:px-12 md:pb-12 md:pt-48">
            <p className="eyebrow text-[#e5eadf]/74">{label}</p>
            <h2 className="display mt-4 max-w-2xl text-5xl leading-[.93] sm:text-6xl">{title}</h2>
          </div>
        </div>
      </div>
    </section>
  );
}

export function PurchasingProcessSection({ locale, contentBlock }: { locale: Locale; contentBlock?: PublicContentBlock | null }) {
  const t = copy[locale], label = contentBlock?.eyebrow || t.processLabel, title = contentBlock?.heading || t.processTitle;

  return (
    <section className="gradient-sage py-20 md:py-[clamp(6.25rem,8vw,8.25rem)]" id="process">
      <div className="container">
        <div className="grid gap-9 lg:grid-cols-[.62fr_1.38fr] lg:gap-14">
          <p className="eyebrow pt-2 text-[#617060]">{label}</p>
          <div>
            <h2 className="display max-w-4xl text-5xl leading-[.94] sm:text-6xl lg:text-7xl">{title}</h2>
            <ol className="mt-12 grid border-t border-[#203128]/20 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4">
              {t.steps.map(([number, title, text]) => (
                <li className="border-b border-[#203128]/20 py-8 sm:px-7 sm:odd:border-r sm:odd:px-0 sm:even:pr-0 lg:px-8 lg:border-r lg:last:border-r-0 lg:first:pl-0 lg:last:pr-0" key={number}>
                  <p className="display text-4xl leading-none text-[#314438]">{number}</p>
                  <h3 className="mt-6 text-[.72rem] font-bold uppercase leading-5 tracking-[.12em]">{title}</h3>
                  <p className="mt-4 max-w-xs text-sm leading-6 text-[#566056]">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CommercialCtaSection({ locale, contentBlock }: { locale: Locale; contentBlock?: PublicContentBlock | null }) {
  const t = copy[locale], label = contentBlock?.eyebrow || t.ctaLabel, title = contentBlock?.heading || t.ctaTitle, text = contentBlock?.body || t.ctaText;
  const quotePath = contentBlock?.ctaUrl || (locale === "sv" ? "/sv/request-quote" : "/request-quote"), quoteLabel = contentBlock?.ctaLabel || t.quote;

  return (
    <section className="surface-dark py-20 text-[#f7f5ef] md:py-[clamp(6.25rem,9vw,8.75rem)]">
      <div className="container grid gap-10 lg:grid-cols-[.62fr_1.38fr] lg:gap-14">
        <p className="eyebrow pt-2 text-[#dce4d7]/68">{label}</p>
        <div>
          <h2 className="display max-w-4xl text-5xl leading-[.94] sm:text-6xl lg:text-7xl">{title}</h2>
          <p className="mt-7 max-w-2xl text-base leading-7 text-[#f7f5ef]/78 sm:text-lg sm:leading-8">{text}</p>
          <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-7">
            <Link className="button button-light w-full border-[#f7f5ef] bg-[#f7f5ef] text-[#203128] hover:bg-[#e6eadf] sm:w-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white" href={quotePath}>
              {quoteLabel}<span aria-hidden="true" className="arrow">↗</span>
            </Link>
            <Link className="button w-full border border-[#f7f5ef]/48 text-[#f7f5ef] hover:border-[#f7f5ef] sm:w-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white" href={`${quotePath}?intent=sample`}>
              {t.sample}<span aria-hidden="true" className="arrow">↗</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
