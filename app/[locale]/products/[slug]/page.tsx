import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetail } from "../../../../components/product-detail";
import { getPublicProductBySlug, getPublicProductFamily, getRelatedPublicProducts } from "../../../../lib/cms/products";
import { getPreviewProductBySlug } from "../../../../lib/cms/products";
import { draftMode } from "next/headers";
import { getAdminIdentity } from "../../../../lib/admin/auth";
import { JsonLd } from "../../../../components/json-ld";
import { breadcrumbSchema, productSchema } from "../../../../lib/seo/structured-data";
import { productMetadata } from "../../../../lib/seo/product-metadata";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const revalidate = 120;
export const dynamicParams = true;

async function productForRequest(slug: string) {
  const preview = await draftMode();
  if (preview.isEnabled && await getAdminIdentity()) return getPreviewProductBySlug(slug);
  return getPublicProductBySlug(slug);
}

const nameOf = (collection: string, variant?: string) => `${collection}${variant ? ` ${variant}` : ""}`;

function diagnosticError(slug: string, stage: string, error: unknown): void {
  console.error("[product-detail][server-error]", { slug, stage, error: error instanceof Error ? { name: error.name, message: error.message, stack: error.stack } : String(error) });
}

function diagnosticShape(slug: string, product: Awaited<ReturnType<typeof productForRequest>>): void {
  const field = (value: unknown) => ({ type: typeof value, present: value !== null && value !== undefined });
  const category = product?.category;
  console.log("[product-detail][shape]", {
    slug,
    collection: field(product?.collection),
    variant: { ...field(product?.variant), nullish: product?.variant == null },
    marketingSize: field(product?.marketingSize),
    finish: field(product?.finish),
    category: { type: typeof category, value: ["indoor", "outdoor", "large-format", "facade", "stair", "pool", "special"].includes(String(category)) ? category : undefined },
    applications: { type: typeof product?.applications, isArray: Array.isArray(product?.applications), length: Array.isArray(product?.applications) ? product.applications.length : undefined },
    images: { object: typeof product?.images === "object" && product?.images !== null },
    primary: field(product?.images?.primary),
    seo: { object: typeof product?.seo === "object" && product?.seo !== null },
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  console.log("[product-detail][%s][stage:params-resolved]", slug);
  let product;
  try { product = await productForRequest(slug); } catch (error) { diagnosticError(slug, "productForRequest.metadata", error); throw error; }
  console.log("[product-detail][%s][stage:product-loaded]", slug);
  if (!product || (locale !== "en" && locale !== "sv")) return {};
  diagnosticShape(slug, product);
  let generated;
  try { generated = productMetadata(product, locale); } catch (error) { diagnosticError(slug, "productMetadata", error); throw error; }
  console.log("[product-detail][%s][stage:metadata-ok]", slug);
  const description = generated.customDescriptionIsUsable ? (locale === "sv" ? product.seo?.descriptionSv : product.seo?.descriptionEn) as string : generated.description;
  const canonical = locale === "sv" ? `/sv/products/${slug}` : `/products/${slug}`;
  const title = generated.customTitleIsUsable ? (locale === "sv" ? product.seo?.titleSv : product.seo?.titleEn) as string : generated.title;
  return {
    title,
    description,
    alternates: { canonical, languages: { en: `/products/${slug}`, sv: `/sv/products/${slug}`, "x-default": `/products/${slug}` } },
    openGraph: { title, description, url: canonical, type: "website", images: [{ url: product.images.primary, alt: `${name} TileCo surface` }] },
  };
}

export default async function Page({ params }: Props) {
  const { locale, slug } = await params;
  console.log("[product-detail][%s][stage:params-resolved]", slug);
  let product;
  try { product = await productForRequest(slug); } catch (error) { diagnosticError(slug, "productForRequest.page", error); throw error; }
  console.log("[product-detail][%s][stage:product-loaded]", slug);
  if (!product || (locale !== "en" && locale !== "sv")) notFound();
  diagnosticShape(slug, product);
  let relatedProducts: Awaited<ReturnType<typeof getRelatedPublicProducts>>, familyProducts: Awaited<ReturnType<typeof getPublicProductFamily>>;
  try { [relatedProducts, familyProducts] = await Promise.all([getRelatedPublicProducts(product), getPublicProductFamily(product)]); } catch (error) { diagnosticError(slug, "related-products", error); throw error; }
  console.log("[product-detail][%s][stage:related-ready]", slug);
  const name = nameOf(product.collection, product.variant);
  const home = locale === "sv" ? "/sv" : "/";
  let schema: Record<string, unknown>, breadcrumbs: Record<string, unknown>;
  try { schema = productSchema(product, locale); console.log("[product-detail][%s][stage:productSchema-ok]", slug); } catch (error) { diagnosticError(slug, "productSchema", error); throw error; }
  try { breadcrumbs = breadcrumbSchema([{ name: locale === "sv" ? "Hem" : "Home", path: home }, { name: locale === "sv" ? "Produkter" : "Products", path: `${home === "/" ? "" : "/sv"}/products` }, { name: product.collection, path: `${home === "/" ? "" : "/sv"}/collections` }, { name, path: `${home === "/" ? "" : "/sv"}/products/${product.slug}` }]); console.log("[product-detail][%s][stage:breadcrumb-ok]", slug); } catch (error) { diagnosticError(slug, "breadcrumbSchema", error); throw error; }
  try { JSON.stringify(schema); JSON.stringify(breadcrumbs); console.log("[product-detail][%s][stage:props-ready]", slug); } catch (error) { diagnosticError(slug, "json-serialization", error); throw error; }
  console.log("[product-detail][%s][stage:product-detail-props]", slug, { applicationsIsArray: Array.isArray(product.applications), applicationsCount: Array.isArray(product.applications) ? product.applications.length : 0 });
  console.log("[product-detail][%s][stage:render-ready]", slug);
  return <><JsonLd data={schema} /><JsonLd data={breadcrumbs} /><ProductDetail familyProducts={familyProducts} locale={locale} product={product} relatedProducts={relatedProducts} /></>;
}
