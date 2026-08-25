"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { TileProduct } from "../data/tile-products";
import { matchesVariantSelection, type VariantAttribute, variantValue, variantValues } from "../lib/products/families";

type Locale = "en" | "sv";
type Selection = Partial<Record<VariantAttribute, string>>;
const copy = { en: { color: "Colour", size: "Size", finish: "Finish", type: "Type", view: "View selected surface" }, sv: { color: "Kulör", size: "Format", finish: "Yta", type: "Typ", view: "Visa vald yta" } } as const;
const href = (locale: Locale, slug: string) => `${locale === "sv" ? "/sv" : ""}/products/${slug}`;
const attributes: VariantAttribute[] = ["color", "size", "finish", "type"];

export function ProductVariantSelector({ locale, product, members }: { locale: Locale; product: TileProduct; members: TileProduct[]; familyProducts?: TileProduct[] }) {
  const labels = copy[locale];
  const initial = useMemo(() => Object.fromEntries(attributes.map(attribute => [attribute, variantValue(product, attribute)])) as Selection, [product]);
  const [selection, setSelection] = useState<Selection>(initial);
  const values = Object.fromEntries(attributes.map(attribute => [attribute, variantValues(members, attribute)])) as Record<VariantAttribute, string[]>;
  if (members.length < 2) return null;
  const update = (attribute: VariantAttribute, value: string) => setSelection((current) => {
    const next = { ...current, [attribute]: value };
    for (const other of attributes) if (other !== attribute && next[other] && !members.some(member => matchesVariantSelection(member, next))) delete next[other];
    return next;
  });
  const selected = members.find(member => matchesVariantSelection(member, selection));
  return <div className="mt-8 border-t border-[#202420]/18 pt-6">{attributes.map(attribute => values[attribute].length > 1 && <div className="mt-6" key={attribute}><p className="eyebrow text-[var(--label)]">{labels[attribute]}</p><div className="mt-3 flex flex-wrap gap-2">{values[attribute].map(value => { const candidate = { ...selection, [attribute]: value }; const enabled = members.some(member => matchesVariantSelection(member, candidate)); return <button aria-disabled={!enabled} aria-pressed={selection[attribute] === value} className={`min-h-11 border px-3 text-[.68rem] font-bold uppercase tracking-[.1em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 ${selection[attribute] === value ? "border-[#314438] bg-[#314438] text-white" : "border-[#202420]/22 hover:border-[#314438]"} ${enabled ? "" : "cursor-not-allowed line-through opacity-35"}`} disabled={!enabled} key={value} onClick={() => update(attribute, value)} type="button">{value}</button>; })}</div></div>)}{selected && selected.slug !== product.slug && <Link className="mt-7 inline-flex min-h-11 items-center text-[.68rem] font-bold uppercase tracking-[.12em] underline underline-offset-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4" href={href(locale, selected.slug)}>{labels.view} <span aria-hidden="true" className="ml-2">↗</span></Link>}</div>;
}
