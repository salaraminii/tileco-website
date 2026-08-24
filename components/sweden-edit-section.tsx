import Link from "next/link";
import { swedenEditProducts, type TileProduct } from "../data/tile-products";
import { localePath } from "../lib/locale-routes";
import { SurfaceImage } from "./surface-image";

type Locale = "en" | "sv";

type Direction = {
  id: "core" | "architectural" | "outdoor" | "large";
  imagePosition?: string;
  match: (product: TileProduct) => boolean;
  query: string;
};

const directions: Direction[] = [
  { id: "core", query: "size=60%C3%9760%20cm", match: (product) => product.marketingSize === "60×60 cm" },
  { id: "architectural", query: "size=60%C3%97120%20cm", match: (product) => product.marketingSize === "60×120 cm" },
  { id: "outdoor", query: "category=outdoor", imagePosition: "object-center", match: (product) => product.category === "outdoor" && product.thicknessMm === 20 },
  { id: "large", query: "category=large-format", match: (product) => product.category === "large-format" },
];

const copy = {
  en: {
    eyebrow: "04 — The Sweden Edit",
    title: "Surfaces selected for Nordic projects.",
    text: "A focused porcelain selection shaped around Nordic interiors, commercial projects and outdoor environments.",
    cta: "Explore all surfaces",
    core: ["Core 60×60", "Neutral matt porcelain for versatile architectural use."],
    architectural: ["Architectural 60×120", "Larger-format surfaces for calm, continuous interiors."],
    outdoor: ["Outdoor 20mm", "Structured porcelain for exterior and high-traffic environments."],
    large: ["Large format", "75×150 / 80×120 / 80×160 architectural surfaces."],
  },
  sv: {
    eyebrow: "04 — Sverigeurvalet",
    title: "Ytor utvalda för nordiska projekt.",
    text: "Ett fokuserat urval av porslin för nordiska interiörer, kommersiella projekt och utomhusmiljöer.",
    cta: "Utforska alla ytor",
    core: ["Core 60×60", "Neutral matt porslin för mångsidig arkitektonisk användning."],
    architectural: ["Arkitektonisk 60×120", "Större format för lugna, sammanhängande interiörer."],
    outdoor: ["Utomhus 20 mm", "Strukturerat porslin för exteriöra miljöer och hög trafik."],
    large: ["Storformat", "Arkitektoniska ytor i 75×150 / 80×120 / 80×160."],
  },
} as const;

const cardLayout = ["md:col-span-7 md:row-span-2", "md:col-span-5", "md:col-span-5", "md:col-span-7"] as const;

export function SwedenEditSection({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const productsPath = localePath(locale, "/products");

  return <section className="surface-mineral py-24 md:py-30" id="collections">
    <div className="container">
      <div className="grid gap-9 md:grid-cols-[.62fr_1.38fr]">
        <p className="eyebrow pt-3 text-[var(--label)]">{t.eyebrow}</p>
        <div><h2 className="display max-w-4xl text-5xl leading-[.94] sm:text-6xl lg:text-7xl">{t.title}</h2><p className="mt-8 max-w-2xl text-lg leading-8 text-[#585b55]">{t.text}</p></div>
      </div>
      <div className="mt-16 grid gap-5 md:grid-cols-12 md:gap-7">
        {directions.map((direction, index) => {
          const product = swedenEditProducts.find(direction.match);
          const [title, description] = t[direction.id];
          const href = `${productsPath}?${direction.query}`;
          const productName = product ? `${product.collection}${product.variant ? ` ${product.variant}` : ""}` : "TileCo surface";
          return <Link className={`group relative flex min-h-[20rem] overflow-hidden bg-[#d8d3c6] p-6 text-[#f7f5ef] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-5 focus-visible:outline-[#314438] sm:p-8 ${cardLayout[index]}`} href={href} key={direction.id}>
            {product && <SurfaceImage alt={`${productName} porcelain surface`} className={`object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025] ${direction.imagePosition ?? ""}`} sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 58vw" src={product.images.primary} />}
            <div className="absolute inset-0 bg-gradient-to-t from-[#172019]/78 via-[#172019]/20 to-[#172019]/6 transition-colors duration-300 group-hover:from-[#172019]/86" />
            <div className="relative z-10 mt-auto max-w-lg"><p className="eyebrow text-white/70">0{index + 1}</p><h3 className="display mt-4 text-4xl leading-[.92] sm:text-5xl">{title}</h3><p className="mt-4 max-w-sm text-sm leading-6 text-white/82">{description}</p><p className="mt-6 text-[.66rem] font-bold uppercase tracking-[.12em] text-white/78">{productName} <span aria-hidden="true">↗</span></p></div>
          </Link>;
        })}
      </div>
      <Link className="mt-12 inline-flex min-h-11 items-center text-[.72rem] font-bold uppercase tracking-[.12em] underline underline-offset-7 transition-opacity hover:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-5 focus-visible:outline-[#314438]" href={productsPath}>{t.cta} <span aria-hidden="true" className="ml-2">↗</span></Link>
    </div>
  </section>;
}
