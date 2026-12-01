import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SingleProduct } from "@/components/products/SingleProduct";
import { Products } from "@/components/products/Products";
import { getProduct, getRandomProducts, productHref, products } from "@/app/actions";
import { YouMightAlsoLikeHeading } from "./YouMightAlsoLike";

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
    return { title: "Product not found" };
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

  return (
    <section className="pt-14">
      <SingleProduct product={product} />
      <YouMightAlsoLikeHeading />
      <Products products={randomProducts} />
    </section>
  );
}
