import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductOverview } from "../../../components/product-overview";
import { getPublicProducts } from "../../../lib/cms/products";

type Props={params:Promise<{locale:string}>;searchParams:Promise<{type?:string;application?:string;size?:string;category?:string;finish?:string;look?:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{const {locale}=await params;if(locale!=="en"&&locale!=="sv")return {};const title=locale==="en"?"Porcelain & Ceramic Products":"Porslins- och keramikprodukter";const description=locale==="en"?"Porcelain and ceramic tile collections for wholesale, hospitality and commercial procurement.":"Porslins- och keramikserier för grossistledet, hotell och kommersiella inköp.";const canonical=locale==="sv"?"/sv/products":"/products";return {title,description,alternates:{canonical,languages:{en:"/products",sv:"/sv/products","x-default":"/products"}}};}
export const revalidate = 120;
export default async function ProductsPage({params,searchParams}:Props){const [{locale},filters,products]=await Promise.all([params,searchParams,getPublicProducts()]);if(locale!=="en"&&locale!=="sv")notFound();return <ProductOverview filters={filters} locale={locale} products={products}/>;}
