import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetail } from "../../../../components/product-detail";
import { getProductBySlug, tileProducts } from "../../../../data/tile-products";

type Props = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return tileProducts.flatMap((product) => [{ locale: "en", slug: product.slug }, { locale: "sv", slug: product.slug }]);
}

const nameOf = (collection: string, variant?: string) => `${collection}${variant ? ` ${variant}` : ""}`;
const known = (value: string | null | undefined) => value && value !== "Not confirmed" ? value : null;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = getProductBySlug(slug);
  if (!product || (locale !== "en" && locale !== "sv")) return {};
  const name = nameOf(product.collection, product.variant);
  const detail = [product.marketingSize !== "Not confirmed" ? product.marketingSize.replace(" cm", "") : null, known(product.finish)].filter(Boolean).join(" ");
  const description = locale === "sv"
    ? `${name}${detail ? ` ${detail}` : ""} — TileCo-yta för professionella projekt. Teknisk information finns på begäran.`
    : `${name}${detail ? ` ${detail}` : ""} — a TileCo surface for professional projects. Technical information is available on request.`;
  const canonical = locale === "sv" ? `/sv/products/${slug}` : `/products/${slug}`;
  return { title: `${name}${detail ? ` ${detail}` : ""}`, description, alternates: { canonical, languages: { en: `/products/${slug}`, sv: `/sv/products/${slug}`, "x-default": `/products/${slug}` } } };
}

export default async function Page({ params }: Props) {
  const { locale, slug } = await params;
  const product = getProductBySlug(slug);
  if (!product || (locale !== "en" && locale !== "sv")) notFound();
  return <ProductDetail locale={locale} product={product} />;
}
