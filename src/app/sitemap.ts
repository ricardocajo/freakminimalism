import type { MetadataRoute } from "next";
import { storefrontProducts } from "@/data/products";
import { productHref } from "@/app/actions";
import { SITE_URL } from "@/lib/site";

// Category URLs as the menu links them.
const CATEGORY_PATHS = ["woman", "man", "kids", "hats", "accessories", "art", "handcraft", "3dworks", "partnerships"];
const PAGES = ["", "/customize", "/about", "/delivery", "/safe-shopping", "/size-guide"];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...PAGES.map((path) => ({ url: `${SITE_URL}${path}`, changeFrequency: "weekly" as const, priority: path ? 0.6 : 1 })),
    ...CATEGORY_PATHS.map((c) => ({ url: `${SITE_URL}/${c}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...storefrontProducts.map((p) => ({
      url: `${SITE_URL}${productHref(p._id)}`,
      images: p.images.slice(0, 1).map((img) => `${SITE_URL}${img}`),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
