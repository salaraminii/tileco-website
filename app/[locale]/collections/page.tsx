import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductOverview } from "../../../components/product-overview";
import { getPublicProducts } from "../../../lib/cms/products";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== "en" && locale !== "sv") return {};
  const canonical = locale === "sv" ? "/sv/collections" : "/collections";
  return { title: locale === "en" ? "Architectural Surface Collections | TileCo" : "Kollektioner av arkitektoniska ytor | TileCo", description: locale === "en" ? "Explore TileCo porcelain and ceramic collections for professional tile sourcing, project specification and wholesale buyers in Sweden and Northern Europe." : "Utforska TileCos porslins- och keramikkollektioner för projektspecifikation, grossistinköp och professionella inköp i Sverige och norra Europa.", alternates: { canonical, languages: { en: "/collections", sv: "/sv/collections", "x-default": "/collections" } } };
}

export default async function Page({ params }: Props) {
  const [{ locale }, products] = await Promise.all([params, getPublicProducts()]);
  if (locale !== "en" && locale !== "sv") notFound();
  return <ProductOverview locale={locale} products={products}/>;
}
