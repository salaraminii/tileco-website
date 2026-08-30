import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuidePage } from "../../../../components/guides";
type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> { const { locale } = await params; if (locale !== "en") return {}; return { title: "Architect’s Tile Specification Workflow", description: "A practical workflow for architects specifying tiles in architectural projects, from design intent and samples to product references, schedules and technical review.", alternates: { canonical: "/guides/architect-tile-specification-workflow", languages: { en: "/guides/architect-tile-specification-workflow", sv: "/sv/guider/arkitektens-arbetsflode-for-kakelspecifikation", "x-default": "/guides/architect-tile-specification-workflow" } } }; }
export default async function Page({ params }: Props) { const { locale } = await params; if (locale !== "en") notFound(); return <GuidePage locale="en" variant="architect"/>; }
