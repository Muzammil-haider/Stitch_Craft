import type { Metadata } from "next";
import "./globals.css";
import "./visual-effects.css";
import "./hero-animation.css";
import "./fonts.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MobileQuoteBar } from "@/components/mobile-quote-bar";
import { ScrollEffects } from "@/components/scroll-effects";
import { HeroMotion } from "@/components/hero-motion";
import { getBrand, getCategories } from "@/lib/site-data";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "StitchCraft — Made to mean more", template: "%s | StitchCraft" },
  description: "Thoughtfully made custom patches, apparel and headwear for teams, brands and communities.",
  openGraph: { title: "StitchCraft — Made to mean more", description: "Custom goods, thoughtfully made.", type: "website" },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [brand, categories] = await Promise.all([getBrand(), getCategories()]);
  const brandName = brand?.brandName || "StitchCraft";
  return <html lang="en" data-scroll-behavior="smooth"><body style={{ "--ink": brand?.primary || "#123b36", "--rust": brand?.accent || "#3e8e7e" } as React.CSSProperties}><ScrollEffects/><HeroMotion/><a className="skip-link" href="#main">Skip to content</a><SiteHeader brandName={brandName} categories={categories} announcement={brand?.announcement || "Independent custom goods, made with care."}/><main id="main">{children}</main><MobileQuoteBar/><SiteFooter brandName={brandName} email={brand?.email} instagram={brand?.instagram} linkedin={brand?.linkedin}/></body></html>;
}
