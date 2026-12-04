import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    // Cart, payment and API routes have nothing worth indexing.
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/cart", "/success"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
