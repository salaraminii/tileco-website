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
    <section className="relative bg-[#203128] px-6 py-14 text-center text-[#f7f5ef] sm:px-10 md:py-16">
      <div className="mx-auto max-w-2xl"><p className="eyebrow text-[#dbe4d5]/75">{sv ? "Kontaktteam" : "Contact team"}</p><h1 className="display mt-4 text-5xl leading-[.92] sm:text-6xl">{sv ? "Våra kontaktpersoner" : "Our contacts"}</h1><p className="mx-auto mt-5 max-w-xl text-base leading-7 text-[#dbe4d5]/82">{sv ? "Direktkontakter för export, affärsförfrågningar, leverantörssamordning och logistik." : "Direct contacts for export, commercial enquiries, supplier coordination and logistics."}</p></div>
    </section>
    <ContactTeamSection locale={locale} members={members}/>
    <section className="container py-12 md:py-16"><div className="grid gap-8 md:grid-cols-[.62fr_1.38fr]"><p className="eyebrow pt-2 text-[#76776f]">{sv ? "Vad gäller er förfrågan?" : "What can we help with?"}</p><ul className="grid gap-3 border-t border-[#202420]/18 pt-4 sm:grid-cols-2 lg:grid-cols-3">{purposes[locale].map((purpose) => <li className="border-b border-[#202420]/14 py-3 text-base text-[#303a31]" key={purpose}>{purpose}</li>)}</ul></div></section>
    <ContactSection locale={locale} contentBlock={contentBlock}/>
  </main>;
}
