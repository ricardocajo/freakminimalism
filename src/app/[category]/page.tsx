import { Products } from "@/components/products/Products";
import { notFound } from "next/navigation";
import { getCategoryProducts, isKnownCategory } from "../actions";
import ProductSkeleton from "@/components/skeletons/ProductSkeleton";
import { Suspense } from "react";
import pt from "../../../public/locales/pt/common.json";

type Props = {
  params: Promise<{ category: string }>;
};

const capitalizeFirstLetter = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// Tab title = the Portuguese menu label, so it matches the menu (the URL slug
// is English: /hats would otherwise title the page "Hats").
const menuKeyFor: Record<string, string> = { parcerias: "partnerships", artesanato: "handcraft" };
const categoryTitle = (slug: string) => {
  const key = menuKeyFor[slug.toLowerCase()] ?? slug.toLowerCase();
  const label = (pt.navbar as Record<string, string>)[key];
  return label ?? capitalizeFirstLetter(slug);
};

export async function generateMetadata({ params }: Props) {
  const { category } = await params;
  if (!isKnownCategory(category)) return {};
  const title = categoryTitle(category);

  return {
    title,
    description: `${title} — Descobre peças minimalistas e personalizáveis da Freak Minimalism.`,
  };
}

const CategoryProducts = ({ category }: { category: string }) => {
  const products = getCategoryProducts(category);
  return <Products products={products} extraClassname={`category-${category.toLowerCase()}`} />;
};

const CategoryPage = async ({ params }: Props) => {
  const { category } = await params;
  if (!isKnownCategory(category)) notFound();
  return (
    <section>
      <Suspense fallback={<ProductSkeleton extraClassname="" numberProducts={6} />}>
        <CategoryProducts category={category} />
      </Suspense>
    </section>
  );
};

export default CategoryPage;
