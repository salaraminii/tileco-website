import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollectionDetailPage } from "../../../../components/collections-page";
import { getPublicProducts } from "../../../../lib/cms/products";
import { architecturalCollections, getArchitecturalCollection } from "../../../../lib/products/collections";

type Props = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() { return ["en", "sv"].flatMap((locale) => architecturalCollections.map((collection) => ({ locale, slug: collection.slug }))); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const collection = getArchitecturalCollection(slug);
  if (!collection || (locale !== "en" && locale !== "sv")) return {};
  const content = collection.copy[locale];
  const canonical = locale === "sv" ? `/sv/collections/${slug}` : `/collections/${slug}`;
  return { title: content.name, description: content.description, alternates: { canonical, languages: { en: `/collections/${slug}`, sv: `/sv/collections/${slug}`, "x-default": `/collections/${slug}` } }, openGraph: { title: content.name, description: content.description, url: canonical, images: [{ url: collection.image, alt: content.imageAlt }] } };
}

export default async function Page({ params }: Props) {
  const [{ locale, slug }, products] = await Promise.all([params, getPublicProducts()]);
  const collection = getArchitecturalCollection(slug);
  if (!collection || (locale !== "en" && locale !== "sv")) notFound();
  return <CollectionDetailPage collection={collection} locale={locale} products={products}/>;
}
