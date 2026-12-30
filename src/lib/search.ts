import type { Product } from "@/types/types";
import { productOptions } from "@/data/options";
import en from "../../public/locales/en/common.json";
import es from "../../public/locales/es/common.json";
import pt from "../../public/locales/pt/common.json";

const LOCALES = [pt, en, es];

// Menu label key of the category tags that differ from it.
const MENU_KEY: Record<string, string> = { parcerias: "partnerships", artesanato: "handcraft" };

// Other words people type for a kind of piece, keyed by what its Portuguese name starts with.
const SYNONYMS: Record<string, string> = {
  hoodie: "camisola capuz sweat casaco sweatshirt sudadera",
  sweat: "camisola sweatshirt hoodie capuz sudadera jumper",
  "t-shirt": "camisola camiseta tee top",
  bone: "chapeu cap gorra",
  panama: "chapeu bucket",
  gorro: "chapeu touca beanie",
  avental: "cozinha apron",
  "tote bag": "saco mala bolsa",
  "porta-chaves": "chaveiro llavero keyring",
  toalha: "praia banho",
  cinzeiro: "cinza fumar",
};

const normalise = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

/** Words of a text, with hyphenated ones also joined: "T-Shirt" gives t, shirt and tshirt. */
const wordsOf = (text: string) => {
  const plain = normalise(text);
  return [...plain.split(/[^a-z0-9]+/), ...plain.replace(/-/g, "").split(/[^a-z0-9]+/)].filter(Boolean);
};

/** "hoodies" → "hoodie", so plurals find the singular. */
const singular = (word: string) => (word.length > 3 ? word.replace(/s$/, "") : word);

const searchWords = (product: Product): string[] => {
  const name = normalise(product.translations.pt.name);
  const synonyms = Object.entries(SYNONYMS)
    .filter(([start]) => name.startsWith(start))
    .map(([, words]) => words);
  const categories = product.categories.flatMap((tag) => {
    const key = MENU_KEY[tag] ?? tag;
    return LOCALES.map((l) => (l.navbar as Record<string, string>)[key] ?? tag);
  });
  const colours = productOptions(product).colors.flatMap((c) =>
    c.names ? Object.values(c.names) : LOCALES.map((l) => (l.colors as Record<string, string>)[c.id] ?? c.id),
  );
  const names = Object.values(product.translations).map((tr) => tr.name);
  return wordsOf([...names, ...synonyms, ...categories, ...colours].join(" "));
};

/** Products matching every word typed (name, category, colour or a common synonym, in any language). */
export function searchProducts(products: Product[], query: string): Product[] {
  const terms = normalise(query)
    .replace(/-/g, "")
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map(singular);
  if (terms.length === 0) return products;
  return products.filter((product) => {
    const words = searchWords(product);
    return terms.every((term) => words.some((word) => word.startsWith(term)));
  });
}
