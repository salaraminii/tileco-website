// TILECO PUBLIC BUSINESS SETTINGS
// Edit public company, contact, team and About information here.
// Never add private supplier/manufacturer information here.
export const siteConfig = {
  name: "TileCo",
  description: "TileCo supplies selected porcelain and ceramic surfaces for wholesalers, distributors, architects and commercial projects across Northern Europe.",
  defaultLocale: "en" as const,
  supportedLocales: ["en", "sv"] as const,
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  business: {
    companyName: "TileCo",
    location: "Örebro, Sweden",
    email: "Salaramini1993@gmail.com",
    phoneRaw: "+46707478562",
    phoneDisplay: "+46 70 747 85 62",
    whatsappRaw: "46707478562",
    whatsappUrl: "https://wa.me/46707478562",
    team: {
      salar: { name: "Salar", roleEn: "Export & Business Development Manager", roleSv: "Export- och affärsutvecklingsansvarig" },
      saman: { name: "Saman", roleEn: "Logistics & Supplier Relations Manager", roleSv: "Ansvarig för logistik och leverantörsrelationer" },
    },
    about: {
      en: "TileCo was created with a simple goal: to make sourcing high-quality tiles for the Scandinavian and European markets more reliable, transparent, and straightforward.\n\nBased in Sweden and working closely with manufacturers and suppliers, our focus goes beyond simply finding products.\n\nWe work to understand what professional buyers need, select the right manufacturing partners, maintain clear communication, and ensure that quality, documentation, logistics, and delivery are handled with care.\n\nOperating between the European market and manufacturers gives us a valuable understanding of both sides of the supply chain — what buyers expect and what producers are capable of delivering.\n\nTileCo is built around a long-term approach to business, where strong relationships matter more than short-term transactions.\n\nOur goal is to make international tile sourcing simpler, more dependable, and better suited to the expectations of architects, developers, contractors, retailers, and professional buyers.\n\nQuality. Transparency. Reliability.\n\nThese principles define the way TileCo works.",
      sv: "TileCo skapades med ett enkelt mål: att göra sourcing och inköp av högkvalitativa kakel- och klinkerprodukter för den skandinaviska och europeiska marknaden mer tillförlitligt, transparent och enkelt.\n\nMed bas i Sverige och ett nära samarbete med tillverkare och leverantörer går vårt arbete längre än att bara hitta produkter.\n\nVi arbetar för att förstå professionella köpares behov, välja rätt tillverkningspartners, upprätthålla tydlig kommunikation och säkerställa att kvalitet, dokumentation, logistik och leverans hanteras med omsorg.\n\nGenom att arbeta mellan den europeiska marknaden och tillverkarna har vi en värdefull förståelse för båda sidor av leveranskedjan — vad köpare förväntar sig och vad producenter kan leverera.\n\nTileCo bygger på ett långsiktigt synsätt där starka affärsrelationer är viktigare än kortsiktiga transaktioner.\n\nVårt mål är att göra internationell sourcing av kakel och klinker enklare, mer pålitlig och bättre anpassad till behoven hos arkitekter, utvecklare, entreprenörer, återförsäljare och professionella inköpare.\n\nKvalitet. Transparens. Pålitlighet.\n\nDessa principer definierar hur TileCo arbetar.",
    },
  },
  contacts: {
    salar: { name: "Salar Amini", email: "salaramini1993@gmail.com", phone: "+46707478562" },
    saman: { name: "Saman Amini", email: "saman123@gmail.com", phone: "+98123456789" },
  },
} as const;

export const localizedMetadata = {
  en: { title: "TileCo | Architectural Porcelain Surfaces for Sweden & Northern Europe", description: "TileCo supplies selected porcelain and ceramic surfaces for wholesalers, architects and commercial projects in Sweden and across Northern Europe.", ogLocale: "en_US", alternateLocale: "sv_SE" },
  sv: { title: "TileCo | Porslins- och keramiska ytor för projekt i Sverige", description: "TileCo erbjuder utvalda porslins- och keramiska ytor för grossister, arkitekter och kommersiella projekt i Sverige och norra Europa.", ogLocale: "sv_SE", alternateLocale: "en_US" },
} as const;
