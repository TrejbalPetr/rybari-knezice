import type { Metadata, Viewport } from "next";
import { Mona_Sans } from "next/font/google";
import "./globals.css";
import { getSettings } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

const mona = Mona_Sans({ variable: "--font-mona", subsets: ["latin", "latin-ext"], axes: ["wdth"] });

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: s.nazev, template: `%s | ${s.nazev}` },
    description: s.popis,
    openGraph: { siteName: s.nazev, locale: "cs_CZ", type: "website", images: s.ogObrazek ? [s.ogObrazek] : undefined },
  };
}

export const viewport: Viewport = { themeColor: "#ffffff", colorScheme: "light" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="cs" className={mona.variable}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
