import { Analytics } from "@vercel/analytics/next";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { getSettings } from "@/lib/content";

export const revalidate = 3600; // rok v patičce se přepne sám

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { menu, nazev } = await getSettings();
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#obsah" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:p-3">Přeskočit na obsah</a>
      <Header menu={[...menu]} name={nazev} />
      <main id="obsah" className="flex-1">{children}</main>
      <Footer />
      {/* Návštěvnost bez cookies. Administrace se nepočítá, je mimo tento layout. */}
      {process.env.VERCEL && <Analytics />}
    </div>
  );
}
