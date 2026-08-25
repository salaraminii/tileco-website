import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { headers } from "next/headers";
import { siteConfig } from "../config/site";
import { getPublicWebsiteSettings } from "../lib/cms/public";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicWebsiteSettings();
  return {
    metadataBase: new URL(siteConfig.url),
    title: { default: settings.defaultMetaTitle || siteConfig.name, template: "%s | TileCo" },
    description: settings.defaultMetaDescription || siteConfig.description,
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const locale = (await headers()).get("x-site-locale") === "sv" ? "sv" : "en";
  return <html lang={locale}><body>{children}<Analytics/><SpeedInsights/></body></html>;
}
