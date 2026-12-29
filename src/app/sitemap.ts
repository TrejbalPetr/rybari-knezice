import type { MetadataRoute } from "next";
import { getNews } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return [
    ...["", "/aktuality", "/akce", "/ulovky", "/rad", "/o-klubu", "/procleny", "/kontakt", "/formular", "/zasady", "/podminky"].map((p) => ({ url: SITE_URL + p })),
    ...(await getNews()).map((a) => ({ url: `${SITE_URL}/aktuality/${a.slug}`, lastModified: a.date })),
  ];
}
