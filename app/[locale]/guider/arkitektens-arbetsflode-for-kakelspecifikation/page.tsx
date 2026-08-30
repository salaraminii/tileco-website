import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuidePage } from "../../../../components/guides";
type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> { const { locale } = await params; if (locale !== "sv") return {}; return { title: "Arkitektens arbetsflöde för kakelspecifikation", description: "Ett praktiskt arbetsflöde för arkitekter som specificerar plattor i byggprojekt, från gestaltningsidé och prover till produktreferenser, materialscheman och teknisk granskning.", alternates: { canonical: "/sv/guider/arkitektens-arbetsflode-for-kakelspecifikation", languages: { en: "/guides/architect-tile-specification-workflow", sv: "/sv/guider/arkitektens-arbetsflode-for-kakelspecifikation", "x-default": "/guides/architect-tile-specification-workflow" } } }; }
export default async function Page({ params }: Props) { const { locale } = await params; if (locale !== "sv") notFound(); return <GuidePage locale="sv" variant="architect"/>; }
