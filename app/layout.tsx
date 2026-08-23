import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { headers } from "next/headers";
import { siteConfig } from "../config/site";
import "./globals.css";

export const metadata: Metadata = { metadataBase: new URL(siteConfig.url), title: { default: siteConfig.name, template: "%s | TileCo" }, description: siteConfig.description };

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const locale = (await headers()).get("x-site-locale") === "sv" ? "sv" : "en";
  return <html lang={locale}><body>{children}<Analytics/><SpeedInsights/></body></html>;
}
