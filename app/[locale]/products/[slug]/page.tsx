import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetail } from "../../../../components/product-detail";
import { getPublicProductBySlug, getPublicProductFamily, getRelatedPublicProducts } from "../../../../lib/cms/products";
import { getPreviewProductBySlug } from "../../../../lib/cms/products";
import { draftMode } from "next/headers";
import { getAdminIdentity } from "../../../../lib/admin/auth";
import { JsonLd } from "../../../../components/json-ld";
import { breadcrumbSchema, productSchema } from "../../../../lib/seo/structured-data";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const revalidate = 120;
export const dynamicParams = true;

async function productForRequest(slug: string) {
  const preview = await draftMode();
  if (preview.isEnabled && await getAdminIdentity()) return getPreviewProductBySlug(slug);
  return getPublicProductBySlug(slug);
}

const nameOf = (collection: string, variant?: string) => `${collection}${variant ? ` ${variant}` : ""}`;
const known = (value: string | null | undefined) => value && value !== "Not confirmed" ? value : null;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = await productForRequest(slug);
  if (!product || (locale !== "en" && locale !== "sv")) return {};
  const name = nameOf(product.collection, product.variant);
  const detail = [product.marketingSize !== "Not confirmed" ? product.marketingSize.replace(" cm", "") : null, known(product.finish)].filter(Boolean).join(" ");
  const description = (locale === "sv" ? product.seo?.descriptionSv : product.seo?.descriptionEn) || (locale === "sv"
    ? `${name}${detail ? ` ${detail}` : ""} — TileCo-yta för professionella projekt. Teknisk information finns på begäran.`
    : `${name}${detail ? ` ${detail}` : ""} — a TileCo surface for professional projects. Technical information is available on request.`);
  const canonical = locale === "sv" ? `/sv/products/${slug}` : `/products/${slug}`;
  const title = (locale === "sv" ? product.seo?.titleSv : product.seo?.titleEn) || `${name}${detail ? ` ${detail}` : ""}`;
  return {
    title,
    description,
    alternates: { canonical, languages: { en: `/products/${slug}`, sv: `/sv/products/${slug}`, "x-default": `/products/${slug}` } },
    openGraph: { title, description, url: canonical, type: "website", images: [{ url: product.images.primary, alt: `${name} TileCo surface` }] },
  };
}

export default async function Page({ params }: Props) {
  const { locale, slug } = await params;
  const product = await productForRequest(slug);
  if (!product || (locale !== "en" && locale !== "sv")) notFound();
  const [relatedProducts, familyProducts] = await Promise.all([getRelatedPublicProducts(product), getPublicProductFamily(product)]);
  const name = nameOf(product.collection, product.variant);
  const home = locale === "sv" ? "/sv" : "/";
  return <><JsonLd data={productSchema(product, locale)} /><JsonLd data={breadcrumbSchema([{ name: locale === "sv" ? "Hem" : "Home", path: home }, { name: locale === "sv" ? "Produkter" : "Products", path: `${home === "/" ? "" : "/sv"}/products` }, { name: product.collection, path: `${home === "/" ? "" : "/sv"}/collections` }, { name, path: `${home === "/" ? "" : "/sv"}/products/${product.slug}` }])} /><ProductDetail familyProducts={familyProducts} locale={locale} product={product} relatedProducts={relatedProducts} /></>;
}
