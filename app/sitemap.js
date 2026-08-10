import { PRODUCTS } from "@/lib/products";
import { SITE } from "@/lib/site";

// Next builds this into /sitemap.xml automatically. Submit that URL in Google
// Search Console once your domain is live.
export default function sitemap() {
  const now = new Date();

  return [
    { url: SITE.url, lastModified: now, changeFrequency: "weekly", priority: 1 },
    ...PRODUCTS.map((p) => ({
      url: `${SITE.url}/product/${p.slug}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    })),
  ];
}
