export const siteConfig = {
  name: "TileCo",
  description: "TileCo supplies selected porcelain and ceramic surfaces for wholesalers, distributors, architects and commercial projects across Northern Europe.",
  defaultLocale: "en" as const,
  supportedLocales: ["en", "sv"] as const,
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  contacts: {
    salar: { name: "Salar Amini", email: "salaramini1993@gmail.com", phone: "+467123456789" },
    saman: { name: "Saman Amini", email: "saman123@gmail.com", phone: "+98123456789" },
  },
} as const;

export const localizedMetadata = {
  en: { title: "TileCo | Porcelain & Ceramic Tile Supply for Professional Buyers", description: "TileCo supplies selected porcelain and ceramic surfaces for wholesalers, distributors, architects and commercial projects across Northern Europe.", ogLocale: "en_US", alternateLocale: "sv_SE" },
  sv: { title: "TileCo | Porslin och keramik för professionella inköpare", description: "TileCo erbjuder utvalda porslins- och keramiska ytor för grossister, distributörer, arkitekter och kommersiella projekt i norra Europa.", ogLocale: "sv_SE", alternateLocale: "en_US" },
} as const;
