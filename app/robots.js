import { SITE } from "@/lib/site";

// Becomes /robots.txt. Checkout and order pages are kept out of the index —
// they are per-customer and would only dilute the pages that matter.
export default function robots() {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/checkout", "/order/", "/api/"] }],
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
