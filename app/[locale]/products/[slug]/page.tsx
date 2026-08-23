import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetail } from "../../../../components/product-detail";
import { productBySlug, products } from "../../../../data/products";
type Props={params:Promise<{locale:string;slug:string}>};
export function generateStaticParams(){return products.flatMap((product)=>[{locale:"en",slug:product.slug},{locale:"sv",slug:product.slug}]);}
export async function generateMetadata({params}:Props):Promise<Metadata>{const {locale,slug}=await params;const product=productBySlug(slug);if(!product||!(locale==="en"||locale==="sv"))return {};return {title:product.name,description:product.description[locale],alternates:{canonical:`/${locale}/products/${slug}`,languages:{en:`/en/products/${slug}`,sv:`/sv/products/${slug}`}}};}
export default async function Page({params}:Props){const {locale,slug}=await params;const product=productBySlug(slug);if(!product||!(locale==="en"||locale==="sv"))notFound();return <ProductDetail locale={locale} product={product}/>;}
