import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SingleProduct } from "@/components/products/SingleProduct";
import { Products } from "@/components/products/Products";
import { getProduct, getRandomProducts, productHref, products } from "@/app/actions";
import { YouMightAlsoLikeHeading } from "./YouMightAlsoLike";
import { isReleased } from "@/lib/release";
import { SITE_URL } from "@/lib/site";
import { SHIPPING_CENTS } from "@/lib/shop";

interface ProductPageProps {
  params: Promise<{ category: string; id: string }>;
}

export function generateStaticParams() {
  // Pre-render every product page at build time. The category segment is
  // cosmetic for product lookups (id is unique), so we use the first
  // category tag the product carries to produce a sensible URL.
  return products.map((p) => ({
    category: (p.categories[0] || "shop").toLowerCase(),
    id: p._id,
  }));
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = getProduct(id);
  if (!product) {
    return { title: "Página não encontrada" };
  }
  // Metadata is Portuguese: it is what search engines index, what the browser
  // tab shows and what social shares preview, and the storefront's audience is
  // Portuguese. The UI itself still hydrates to the visitor's language.
  const { name, description } = product.translations.pt;
  return {
    title: name,
    description: description || undefined,
    // The [category] segment is cosmetic, so one product is reachable under
    // many URLs; point search engines at the one the site links to.
    alternates: { canonical: productHref(id) },
    // Replaces the layout's openGraph object (Next doesn't merge it), so the
    // site-wide fields are repeated here.
    openGraph: {
      type: "website",
      siteName: "Freak Minimalism",
      locale: "pt_PT",
      title: name,
      url: productHref(id),
      images: product.images.slice(0, 1).map((url) => ({ url, alt: name })),
    },
    // Internal test products are reachable by direct URL so we can run real
    // checkouts against them — they must never end up in a search index.
    ...(product.categories.includes("test")
      ? { robots: { index: false, follow: false } }
      : {}),
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  const product = getProduct(id);
  if (!product) {
    notFound();
  }
  const randomProducts = getRandomProducts(id);
  const isTest = product.categories.includes("test");

  // Lets Google show price and availability in search results.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.translations.pt.name,
    ...(product.translations.pt.description ? { description: product.translations.pt.description } : {}),
    image: product.images.map((img) => `${SITE_URL}${img}`),
    brand: { "@type": "Brand", name: "Freak Minimalism" },
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}${productHref(product._id)}`,
      priceCurrency: "EUR",
      price: (product.discountPrice ?? product.price).toFixed(2),
      availability: `https://schema.org/${isReleased(product) ? "InStock" : "PreOrder"}`,
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: { "@type": "MonetaryAmount", value: (SHIPPING_CENTS / 100).toFixed(2), currency: "EUR" },
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "PT" },
      },
    },
  };

  return (
    <section className="pt-14">
      {!isTest && (
        <script
          type="application/ld+json"
          // JSON.stringify can't break out of the script tag except via "<".
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      )}
      <SingleProduct product={product} />
      <YouMightAlsoLikeHeading />
      <Products products={randomProducts} />
    </section>
  );
}
