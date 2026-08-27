"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { TileProduct } from "../data/tile-products";
import { findCompatibleVariant, getProductFamilies, type ProductFamily, variantColor, variantSize, variantType } from "../lib/products/families";
import { SurfaceImage } from "./surface-image";
import { trackEvent } from "../lib/analytics";

type Locale = "en" | "sv";
const copy = {
  en: { title: "Surfaces selected for professional projects.", text: "Explore TileCo surface families by format, finish and application. Choose a direction, then refine the material conversation with our team.", edit: "Sweden Edit", all: "All surfaces", search: "Search surfaces", families: "families", surfaces: "surface options", colours: "Available colours", sizes: "Available formats", types: "Available types", view: "Choose options", quote: "Request pricing" },
  sv: { title: "Ytor utvalda för professionella projekt.", text: "Utforska TileCos ytfamiljer efter format, yta och användning. Välj en riktning och förfina sedan materialsamtalet med vårt team.", edit: "Sverigeurval", all: "Alla ytor", search: "Sök ytor", families: "familjer", surfaces: "ytalternativ", colours: "Tillgängliga kulörer", sizes: "Tillgängliga format", types: "Tillgängliga typer", view: "Välj alternativ", quote: "Begär pris" },
} as const;
const href = (locale: Locale, slug: string) => `${locale === "sv" ? "/sv" : ""}/products/${slug}`;

export function ProductOverview({ locale, products, filters = {} }: { locale: Locale; products: TileProduct[]; filters?: { type?: string; application?: string; size?: string; category?: string; finish?: string; look?: string } }) {
  const t = copy[locale];
  const [mode, setMode] = useState<"edit" | "all">("edit");
  const [query, setQuery] = useState("");
  const source = mode === "edit" ? products.filter((product) => product.swedenEdit) : products;
  const eligible = useMemo(() => source.filter((product) => (!filters.size || product.marketingSize === filters.size) && (!filters.finish || product.finish === filters.finish) && (!filters.category || product.category === filters.category) && (!filters.application || product.applications.includes(filters.application)) && (!filters.look || product.merchandisingTags.includes(filters.look as TileProduct["merchandisingTags"][number])) && (!filters.type || filters.type !== "Outdoor" || product.category === "outdoor")), [source, filters]);
  const visible = useMemo(() => eligible.filter(product => [product.collection, product.variant, product.marketingSize, product.finish, product.category, ...product.applications].filter(Boolean).join(" ").toLowerCase().includes(query.toLowerCase())), [eligible, query]);
  const families = useMemo(() => getProductFamilies(visible), [visible]);
  return <main className="pt-24"><section className="surface-light py-20 md:py-28"><div className="container grid gap-8 md:grid-cols-[.62fr_1.38fr]"><p className="eyebrow pt-3 text-[var(--label)]">{mode === "edit" ? t.edit : t.all}</p><div><h1 className="display max-w-4xl text-5xl leading-[.92] sm:text-6xl lg:text-7xl">{t.title}</h1><p className="mt-8 max-w-2xl text-lg leading-8 text-[#585b55]">{t.text}</p></div></div></section><section className="container py-16 md:py-24"><div className="flex flex-wrap items-end justify-between gap-7 border-y border-[#202420]/18 py-6"><div className="flex gap-5"><button aria-pressed={mode === "edit"} className="min-h-11 border-b border-[#314438] text-[.7rem] font-bold uppercase tracking-[.12em]" onClick={() => setMode("edit")}>{t.edit}</button><button aria-pressed={mode === "all"} className="min-h-11 border-b border-[#314438] text-[.7rem] font-bold uppercase tracking-[.12em]" onClick={() => setMode("all")}>{t.all}</button></div><label className="grid min-w-[min(100%,19rem)] gap-2 text-[.68rem] font-bold uppercase tracking-[.11em] text-[var(--label)]">{t.search}<input className="border-b border-[#202420]/30 bg-transparent py-3 text-base font-normal normal-case tracking-normal outline-none focus:border-[#314438]" onChange={event => setQuery(event.target.value)} value={query}/></label></div><p className="eyebrow mt-8 text-[var(--label)]">{visible.length} {t.surfaces} · {families.length} {t.families}</p><div className="mt-8 grid gap-x-7 gap-y-14 md:grid-cols-2 xl:grid-cols-3">{families.map(family => <FamilyCard family={family} key={family.key} locale={locale}/>)}</div></section></main>;
}

function FamilyCard({ family, locale }: { family: ProductFamily; locale: Locale }) {
  const t = copy[locale];
  const [selected, setSelected] = useState(family.representative);
  const [preview, setPreview] = useState<TileProduct | null>(null);
  const [open, setOpen] = useState(false);
  const [imageProduct, setImageProduct] = useState(() => family.members.find((member) => hasUsableProductImage(member)) ?? family.representative);
  const current = preview && hasUsableProductImage(preview) ? preview : hasUsableProductImage(selected) ? selected : imageProduct;
  const hasTypes = new Set(family.members.map(variantType)).size > 1;
  const hasColours = new Set(family.members.map(variantColor)).size > 1;
  const selectedType = variantType(selected);
  const selectedColour = variantColor(selected);
  const compatible = family.members.filter((member) => (!hasTypes || variantType(member) === selectedType) && (!hasColours || variantColor(member) === selectedColour));
  const colours = [...new Set(family.members.map(variantColor))];
  const types = [...new Set(family.members.map(variantType))];
  const sizes = [...new Set(compatible.map(variantSize))];
  const choose = (member: TileProduct) => { setSelected(member); setPreview(null); setImageProduct(hasUsableProductImage(member) ? member : { ...imageProduct, slug: member.slug, collection: member.collection, variant: member.variant }); };
  const chooseAttribute = (attribute: "color" | "size" | "type", value: string) => {
    const next = attribute === "type" ? family.members.find((member) => variantType(member) === value) : findCompatibleVariant(family.members, selected, attribute === "color" ? { color: value } : { size: value });
    if (next) choose(next);
  };
  const selectorKind = hasTypes ? "type" : hasColours ? "colour" : null;
  const selectedImageUnavailable = !hasUsableProductImage(selected);
  return <article className="group border-t border-[#202420]/18 pt-4"><Link className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-5 focus-visible:outline-[#314438]" href={href(locale, current.slug)}><div className="relative aspect-[1.08] overflow-hidden border border-[#202420]/8 bg-[#e9e7df]"><SurfaceImage alt={`${current.collection}${current.variant ? ` ${current.variant}` : ""} TileCo surface`} className="object-contain p-5 transition-opacity duration-200 group-hover:opacity-95 sm:p-6" sizes="(max-width: 767px) calc(100vw - 2.5rem), (max-width: 1279px) 50vw, 33vw" src={current.images.card ?? current.images.primary}/></div><h2 className="display mt-5 text-3xl leading-none">{current.collection}</h2><p className="mt-2 text-sm leading-6 text-[#585b55]">{hasTypes ? `${types.length} ${t.types}` : `${colours.length} ${t.colours}`} · {sizes.length} {t.sizes}</p></Link><div className="mt-5 md:max-h-0 md:overflow-hidden md:opacity-0 md:transition-all md:group-hover:max-h-96 md:group-hover:opacity-100 md:group-focus-within:max-h-96"><button aria-expanded={open} className="min-h-11 text-[.68rem] font-bold uppercase tracking-[.12em] underline underline-offset-6 md:hidden" onClick={() => setOpen(value => !value)} type="button">{t.view}</button><div className={`${open ? "block" : "hidden"} mt-4 gap-5 md:block`}><div className="grid gap-5 border-t border-[#202420]/14 pt-4 sm:grid-cols-2">{selectorKind === "colour" && <Options label={t.colours} options={colours} selected={selectedColour} onPreview={value => setPreview(family.members.find(member => variantColor(member) === value) ?? null)} onChoose={value => chooseAttribute("color", value)}/>} {selectorKind === "type" && <Options label={t.types} options={types} selected={selectedType} onPreview={value => setPreview(family.members.find(member => variantType(member) === value) ?? null)} onChoose={value => chooseAttribute("type", value)}/>}<Options label={t.sizes} options={sizes} selected={variantSize(selected)} onPreview={value => setPreview(compatible.find(member => variantSize(member) === value) ?? null)} onChoose={value => chooseAttribute("size", value)}/></div></div></div><Link className="mt-5 inline-block text-[.68rem] font-bold uppercase tracking-[.12em] underline underline-offset-6" href={`${locale === "sv" ? "/sv" : ""}/request-quote?product=${encodeURIComponent(selected.slug)}`}>{t.quote} ↗</Link></article>;
}

function hasUsableProductImage(product: TileProduct) {
  const image = product.images.card ?? product.images.primary;
  return Boolean(image && !image.includes("product-placeholder"));
}

function Options({ label, options, selected, onPreview, onChoose }: { label: string; options: string[]; selected: string; onPreview: (value: string) => void; onChoose: (value: string) => void }) { if (options.length < 1) return null; return <div><p className="eyebrow text-[var(--label)]">{label}</p><div className="mt-2 flex flex-wrap gap-2">{options.map(option => <button aria-label={`${label}: ${option}`} aria-pressed={option === selected} className={`min-h-10 border px-3 text-[.65rem] font-bold uppercase tracking-[.1em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 ${option === selected ? "border-[#314438] bg-[#314438] text-white" : "border-[#202420]/20"}`} key={option} onBlur={() => onPreview(selected)} onClick={() => onChoose(option)} onFocus={() => onPreview(option)} onMouseEnter={() => onPreview(option)} onMouseLeave={() => onPreview(selected)} type="button">{option}</button>)}</div></div>; }
