import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SurfacesPage } from "../../../components/surfaces-page";
import { getPublicProducts } from "../../../lib/cms/products";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ look?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== "en" && locale !== "sv") return {};
  const canonical = locale === "sv" ? "/sv/surfaces" : "/surfaces";
  return { title: locale === "sv" ? "Ytor | TileCo" : "Surfaces | TileCo", description: locale === "sv" ? "Utforska TileCos porslins- och keramikytor efter materialets uttryck." : "Browse TileCo porcelain and ceramic surfaces by material character and look.", alternates: { canonical, languages: { en: "/surfaces", sv: "/sv/surfaces", "x-default": "/surfaces" } } };
}

export default async function Page({ params, searchParams }: Props) {
  const [{ locale }, products, query] = await Promise.all([params, getPublicProducts(), searchParams]);
  if (locale !== "en" && locale !== "sv") notFound();
  return <SurfacesPage locale={locale} products={products} selectedTag={query.look}/>;
}
