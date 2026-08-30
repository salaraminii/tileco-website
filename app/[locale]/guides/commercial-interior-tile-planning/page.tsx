import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuidePage } from "../../../../components/guides";
type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> { const { locale } = await params; if (locale !== "en") return {}; return { title: "Commercial Interior Tile Planning", description: "A practical guide to planning tile selections for commercial interiors, including applications, formats, finishes, samples, coordination and project enquiries.", alternates: { canonical: "/guides/commercial-interior-tile-planning", languages: { en: "/guides/commercial-interior-tile-planning", sv: "/sv/guider/planering-av-plattor-for-kommersiella-interiorer", "x-default": "/guides/commercial-interior-tile-planning" } } }; }
export default async function Page({ params }: Props) { const { locale } = await params; if (locale !== "en") notFound(); return <GuidePage locale="en" variant="commercial"/>; }
