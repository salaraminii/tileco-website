import { ContactSection } from "./contact-section";
import { ContactTeamSection } from "./contact-team-section";
import type { PublicContentBlock } from "../lib/cms/content";
import type { PublicTeamMember } from "../lib/cms/public";
import type { Locale } from "../data/products";

const purposes = {
  en: ["Project pricing", "Product selection", "Samples", "Technical documentation", "Logistics / supply"],
  sv: ["Projektpriser", "Produkturval", "Prover", "Teknisk dokumentation", "Logistik / leverans"],
} as const;

export function ContactPageRefined({ locale, contentBlock, members }: { locale: Locale; contentBlock?: PublicContentBlock | null; members: PublicTeamMember[] }) {
  const sv = locale === "sv";
  return <main className="pt-24">
    <section className="surface-light py-12 md:py-16">
      <div className="container grid gap-8 md:grid-cols-[.62fr_1.38fr]">
        <p className="eyebrow pt-2 text-[#76776f]">{sv ? "Kontakt" : "Contact"}</p>
        <div><h1 className="display max-w-3xl text-5xl leading-[.92] sm:text-6xl lg:text-7xl">{sv ? "Låt oss diskutera ert projekt." : "Let’s discuss your project."}</h1><p className="mt-6 max-w-2xl text-lg leading-8 text-[#585b55]">{sv ? "Kontakta TileCo om projektpriser, produkturval, prover, teknisk information och leveransförfrågningar." : "Contact TileCo for project pricing, product selection, samples, technical information and supply enquiries."}</p></div>
      </div>
    </section>
    <section className="container py-12 md:py-16"><div className="grid gap-8 md:grid-cols-[.62fr_1.38fr]"><p className="eyebrow pt-2 text-[#76776f]">{sv ? "Vad gäller er förfrågan?" : "What can we help with?"}</p><ul className="grid gap-3 border-t border-[#202420]/18 pt-4 sm:grid-cols-2 lg:grid-cols-3">{purposes[locale].map((purpose) => <li className="border-b border-[#202420]/14 py-3 text-base text-[#303a31]" key={purpose}>{purpose}</li>)}</ul></div></section>
    <ContactTeamSection locale={locale} members={members}/>
    <ContactSection locale={locale} contentBlock={contentBlock}/>
  </main>;
}
