import Link from "next/link";
import type { TileProduct } from "../data/tile-products";
import { localePath } from "../lib/locale-routes";
import { SurfaceImage } from "./surface-image";

type Locale = "en" | "sv";

const copy = {
  en: { eyebrow: "The Sweden Edit", title: "A restrained palette for Nordic spaces.", text: "Selected porcelain surfaces in warm neutrals, soft greys and architectural formats.", badge: "Sweden Edit", cta: "Explore the Sweden Edit", finishOnRequest: "Finish on request" },
  sv: { eyebrow: "Sverigeurvalet", title: "Ett återhållsamt urval för nordiska miljöer.", text: "Utvalda porslinsytor i varma neutrala toner, mjuka grå nyanser och arkitektoniska format.", badge: "Sverigeurval", cta: "Utforska Sverigeurvalet", finishOnRequest: "Yta på begäran" },
} as const;

const neutralVariants = new Set(["Light Cream", "Cream", "Silver", "Gray", "Cream Rocky", "Silver Rocky"]);
const cardLayout = ["md:col-span-7 md:row-span-2", "md:col-span-5", "md:col-span-5", "md:col-span-7", "md:col-span-4", "md:col-span-4", "md:col-span-4"] as const;
const isNordicNeutral = (product: TileProduct) => Boolean(product.tone) || Boolean(product.variant && neutralVariants.has(product.variant));

export function SwedenEditSection({ locale, products }: { locale: Locale; products: TileProduct[] }) {
  const t = copy[locale], productsPath = localePath(locale, "/products"), featured = products.filter((product) => product.swedenEdit).filter(isNordicNeutral).slice(0, 7);
  return <section className="surface-light py-20 md:py-[clamp(6.25rem,9vw,8.75rem)]" id="collections"><div className="container"><div className="grid gap-8 md:grid-cols-[.62fr_1.38fr]"><p className="eyebrow pt-3 text-[var(--label)]">{t.eyebrow}</p><div><h2 className="display max-w-4xl text-5xl leading-[.94] sm:text-6xl lg:text-7xl">{t.title}</h2><p className="mt-7 max-w-2xl text-lg leading-8 text-[#585b55]">{t.text}</p></div></div><div className="mt-14 grid gap-5 md:grid-cols-12 md:gap-7">{featured.map((product, index) => { const name = `${product.collection}${product.variant ? ` ${product.variant}` : ""}`, finish = product.finish === "Not confirmed" ? t.finishOnRequest : product.finish; return <article className={`group border-t border-[#202420]/16 pt-4 ${cardLayout[index]}`} key={product.id}><Link className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-5 focus-visible:outline-[#314438]" href={localePath(locale, `/products/${product.slug}`)}><div className={`relative overflow-hidden bg-[#d8d3c6] ${index === 0 ? "aspect-[.92] md:h-full md:min-h-[33rem]" : "aspect-[1.12]"}`}><SurfaceImage alt={`${name} TileCo porcelain surface`} className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025] motion-reduce:transition-none" sizes={index === 0 ? "(max-width: 767px) 100vw, 56vw" : "(max-width: 767px) 100vw, 33vw"} src={product.images.primary}/><div className="absolute inset-x-0 top-0 flex justify-between p-5 text-[#f7f5ef]"><p className="eyebrow text-white/76">{t.badge}</p><span aria-hidden="true" className="opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100 motion-reduce:transition-none">↗</span></div></div><div className="mt-5"><h3 className="display text-3xl leading-none sm:text-4xl">{product.collection}</h3>{product.variant && <p className="mt-2 text-sm text-[#585b55]">{product.variant}</p>}<p className="mt-4 text-[.67rem] font-bold uppercase tracking-[.11em] text-[#566258]">{product.marketingSize}{finish ? ` · ${finish}` : ""}</p></div></Link></article>; })}</div><Link className="mt-12 inline-flex min-h-11 items-center text-[.72rem] font-bold uppercase tracking-[.12em] underline underline-offset-7 transition-opacity hover:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-5 focus-visible:outline-[#314438]" href={productsPath}>{t.cta}<span aria-hidden="true" className="ml-2">↗</span></Link></div></section>;
}
