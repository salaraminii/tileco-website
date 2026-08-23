import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollectionsPage } from "../../../components/collections-page";
type Props={params:Promise<{locale:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{const {locale}=await params;if(locale!=="en"&&locale!=="sv")return {};return {title:locale==="en"?"Tile Collections":"Kakelkollektioner",description:locale==="en"?"Architectural tile applications for professional buyers.":"Arkitektoniska kakelanvändningar för professionella köpare.",alternates:{canonical:`/${locale}/collections`,languages:{en:"/en/collections",sv:"/sv/collections"}}};}
export default async function Page({params}:Props){const {locale}=await params;if(locale!=="en"&&locale!=="sv")notFound();return <CollectionsPage locale={locale}/>;}
