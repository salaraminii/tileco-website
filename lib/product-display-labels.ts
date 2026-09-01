import type { SiteLocale } from "./locale-routes";

const swedishValues: Record<string, string> = {
  "White Body": "Vitgods",
  Porcelain: "Porslin",
  Indoor: "Inomhus",
  Outdoor: "Utomhus",
  Floor: "Golv",
  Wall: "Vägg",
  Stair: "Trappa",
  Pool: "Pool",
  "Traffic / outdoor": "Trafik / utomhus",
  Matt: "Matt",
  "Silky Matt": "Silkesmatt",
  "Rough Matt": "Grovmatt",
  "Sugar Matt": "Sockermatt",
  "Nano Polish": "Nanopolering",
  "Crystal Polish": "Kristallpolering",
  "Matt-Spray": "Matt-spray",
  indoor: "Inomhus",
  outdoor: "Utomhus",
  "large-format": "Storformat",
  stair: "Trappa",
  pool: "Pool",
};

/** Localizes controlled technical display values without changing stored data. */
export function getLocalizedProductValue(locale: SiteLocale, value: string): string {
  return locale === "sv" ? swedishValues[value] ?? value : value;
}
