import Link from "next/link";
import type { MerchandisingTag, TileProduct } from "../data/tile-products";
import { localePath } from "../lib/locale-routes";
import { SurfaceImage } from "./surface-image";

type Locale = "en" | "sv";
type LookTag = Extract<MerchandisingTag, "marble" | "warm-neutral" | "grey-neutral">;
type Look = { tag: LookTag; copy: Record<Locale, [string, string]> };
const looks: Look[] = [
  { tag: "warm-neutral", copy: { en: ["Warm neutral", "Soft mineral tones for calm, considered interiors."], sv: ["Varm neutral", "Mjuka mineraltoner för lugna, genomtänkta interiörer."] } },
  { tag: "grey-neutral", copy: { en: ["Grey neutral", "Quiet grey surfaces with a precise architectural character."], sv: ["Grå neutral", "Lugna grå ytor med ett exakt arkitektoniskt uttryck."] } },
  { tag: "marble", copy: { en: ["Marble", "Veined porcelain for more expressive, refined settings."], sv: ["Marmor", "Ådrat porslin för mer uttrycksfulla och förfinade miljöer."] } },
];
const sectionCopy = { en: { eyebrow: "Shop by look", title: "Surface character, simplified.", view: "Explore surfaces" }, sv: { eyebrow: "Utforska efter uttryck", title: "Ytans karaktär, förenklad.", view: "Utforska ytor" } } as const;

export function ShopByLook({ locale, products }: { locale: Locale; products: TileProduct[] }) {
  const t = sectionCopy[locale], productsPath = localePath(locale, "/products");
  return <section className="gradient-dark py-20 text-[#f7f5ef] md:py-[clamp(6.25rem,9vw,8.75rem)]" id="looks"><div className="container"><div className="grid gap-8 md:grid-cols-[.62fr_1.38fr]"><p className="eyebrow pt-3 text-white/55">{t.eyebrow}</p><h2 className="display max-w-4xl text-5xl leading-[.94] sm:text-6xl lg:text-7xl">{t.title}</h2></div><div className="mt-14 grid gap-5 md:grid-cols-12 md:gap-7">{looks.map((look, index) => { const product = products.find((item) => item.merchandisingTags.includes(look.tag)); if (!product) return null; const [title, text] = look.copy[locale]; return <Link className={`group relative flex min-h-[21rem] overflow-hidden bg-[#29382e] p-6 text-[#f7f5ef] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-5 focus-visible:outline-white sm:p-8 ${index === 0 ? "md:col-span-7 md:row-span-2 md:min-h-[37rem]" : "md:col-span-5"}`} href={`${productsPath}?look=${encodeURIComponent(look.tag)}`} key={look.tag}><SurfaceImage alt={`${title} TileCo porcelain surface`} className="object-cover opacity-85 transition-transform duration-500 ease-out group-hover:scale-[1.025] motion-reduce:transition-none" sizes={index === 0 ? "(max-width: 767px) 100vw, 58vw" : "(max-width: 767px) 100vw, 42vw"} src={product.images.primary}/><div className="absolute inset-0 bg-gradient-to-t from-[#152018]/84 via-[#152018]/18 to-[#152018]/5"/><div className="relative z-10 mt-auto max-w-md"><p className="eyebrow text-white/65">{t.eyebrow}</p><h3 className="display mt-4 text-4xl leading-[.92] sm:text-5xl">{title}</h3><p className="mt-4 max-w-sm text-sm leading-6 text-white/80">{text}</p><p className="mt-6 inline-flex min-h-11 items-center text-[.68rem] font-bold uppercase tracking-[.12em] underline underline-offset-6">{t.view}<span aria-hidden="true" className="ml-2 transition-transform group-hover:translate-x-1 motion-reduce:transition-none">↗</span></p></div></Link>; })}</div></div></section>;
}
