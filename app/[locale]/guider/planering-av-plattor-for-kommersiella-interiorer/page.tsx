import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuidePage } from "../../../../components/guides";
type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> { const { locale } = await params; if (locale !== "sv") return {}; return { title: "Planering av plattor för kommersiella interiörer", description: "En praktisk guide till planering av plattor för kommersiella interiörer, med fokus på användningsområden, format, ytbehandlingar, prover, samordning och projektförfrågningar.", alternates: { canonical: "/sv/guider/planering-av-plattor-for-kommersiella-interiorer", languages: { en: "/guides/commercial-interior-tile-planning", sv: "/sv/guider/planering-av-plattor-for-kommersiella-interiorer", "x-default": "/guides/commercial-interior-tile-planning" } } }; }
export default async function Page({ params }: Props) { const { locale } = await params; if (locale !== "sv") notFound(); return <GuidePage locale="sv" variant="commercial"/>; }
