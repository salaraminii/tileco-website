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
  en: { title: "TileCo | Architectural Porcelain Surfaces for Sweden & Northern Europe", description: "TileCo supplies selected porcelain and ceramic surfaces for wholesalers, architects and commercial projects in Sweden and across Northern Europe.", ogLocale: "en_US", alternateLocale: "sv_SE" },
  sv: { title: "TileCo | Porslins- och keramiska ytor för projekt i Sverige", description: "TileCo erbjuder utvalda porslins- och keramiska ytor för grossister, arkitekter och kommersiella projekt i Sverige och norra Europa.", ogLocale: "sv_SE", alternateLocale: "en_US" },
} as const;
