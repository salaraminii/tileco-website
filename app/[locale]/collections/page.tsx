import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollectionsPage } from "../../../components/collections-page";
import { getPublicProducts } from "../../../lib/cms/products";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== "en" && locale !== "sv") return {};
  const canonical = locale === "sv" ? "/sv/collections" : "/collections";
  return { title: locale === "en" ? "Architectural Surface Collections" : "Kollektioner av arkitektoniska ytor", description: locale === "en" ? "Collection-led porcelain and ceramic surface discovery for Scandinavian projects." : "Kollektioner av porslin och keramik för skandinaviska projekt.", alternates: { canonical, languages: { en: "/collections", sv: "/sv/collections", "x-default": "/collections" } } };
}

export default async function Page({ params }: Props) {
  const [{ locale }, products] = await Promise.all([params, getPublicProducts()]);
  if (locale !== "en" && locale !== "sv") notFound();
  return <CollectionsPage locale={locale} products={products}/>;
}
