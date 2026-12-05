export type Subcategory = {
  name: string;
  path: string;
  /** Card photo on the Personalizar page: a real front photo, ideally white (reads on the dark page). */
  image: string;
};

export type Category = {
  name: string;
  subcategories: Subcategory[];
};

// Map color/file codes (e.g., "00" from "00.png") to human-readable labels.
export const COLOR_CODE_MAP: Record<string, string> = {
  "00": "Branco",
  "11": "Preto Escuro",
  "1L": "Azul Claro / Light Blue",
  "24": "Vermelho / Red",
  "2C": "Amarelo Solar",
  "32": "Laranja",
  "33": "Verde Escuro / Dark Green",
  "37": "Castanho",
  "3E": "Verde Garrafa / Bottle Green",
  "42": "Verde",
  "44": "Verde Escuro",
  "48": "Laranja / Orange",
  "4F": "Verde Orquidia",
  "4K": "Bege / Beige",
  "4L": "Castanho Urbano",
  "52": "Vermelho",
  "54": "Bordeaux",
  "55": "Magenta / Magenta",
  "5J": "Coral / Coral",
  "5N": "Roxo Radiante",
  "5P": "Pêssego / Peach",
  "5R": "Cereja / Cherry",
  "62": "Azul Milenio",
  "63": "Cinza Escuro / Dark Gray",
  "64": "Cinza Claro / Light Gray",
  "6D": "Carvão / Charcoal",
  "6K": "Grafite / Graphite",
  "6M": "Antracite / Anthracite",
  "6N": "Prata / Silver",
  "6P": "Chumbo / Lead",
  "6T": "Petróleo / Teal",
  "6W": "Azul Petróleo / Petrol Blue",
  "6X": "Azul Escuro / Dark Blue",
  "6Y": "Azul Noite / Midnight Blue",
  "80": "Verde Lima / Lime",
  "81": "Bege",
  "92": "Cinzento Claro",
  "93": "Cinzento Escuro",
  "96": "Preto Claro",
  B5: "Vermelho e Branco",
  B6: "Azul e Branco",
  // Supplier codes without a name from the supplier: named after the photo's colour.
  "39": "Caqui",
  "46": "Verde Garrafa",
  "47": "Verde Oliva",
  "56": "Malva",
  "65": "Azul Marinho",
  "95": "Cinzento Mesclado",
  "141": "Vermelho Cereja",
  "1D": "Preto",
  "2E": "Amarelo",
  "3H": "Laranja",
  "4M": "Verde Menta",
  "5T": "Rosa Claro",
  "5W": "Rosa Shock",
  "5Z": "Bordo",
  "6I": "Azul Gelo",
  "6L": "Azul Real",
  "6S": "Azul Marinho",
  "6V": "Azul Acinzentado",
  "9C": "Cinzento",
  "9F": "Cinzento Escuro",
  "9G": "Cinzento Pedra",
  "3M": "Castanho",
  "4N": "Verde Água",
  "4P": "Verde",
  "4R": "Verde Lima / Lime",
  "6Q": "Azul Acinzentado",
  "8A": "Creme",
  "3A": "Laranja",
  "6F": "Azul Índigo",
  "43": "Verde",
  "5F": "Rosa Shock",
  "6G": "Azul Céu",
  CM: "Castanho Escuro",
};

export const CATEGORIES: Category[] = [
  { name: "Patches", subcategories: [] },
  { name: "Pedido Especial", subcategories: [] },
  {
    name: "King",
    subcategories: [
      { name: "T-Shirt", path: "/personalizar/KING/T-SHIRT", image: "/images/personalizar/KING/T-SHIRT/150/Luanda_White_Front.jpg" },
      { name: "Hood", path: "/personalizar/KING/HOOD", image: "/images/personalizar/KING/HOOD/Branco.png" },
      { name: "Sweat", path: "/personalizar/KING/SWEAT", image: "/images/personalizar/KING/SWEAT/Branco.png" },
      { name: "Polo", path: "/personalizar/KING/POLO", image: "/images/personalizar/KING/POLO/Monaco_White_Front.jpg" },
      { name: "Manga Comprida", path: "/personalizar/KING/M.COMPRIDA", image: "/images/personalizar/KING/M.COMPRIDA/Bucharest_White_Front.jpg" },
      { name: "Zipp", path: "/personalizar/KING/ZIPP", image: "/images/personalizar/KING/ZIPP/Preto.png" },
    ],
  },
  {
    name: "Queen",
    subcategories: [
      { name: "T-Shirt", path: "/personalizar/QUEEN/T-SHIRT", image: "/images/personalizar/QUEEN/T-SHIRT/150/Sofia_White_Front.jpg" },
      { name: "Hood", path: "/personalizar/QUEEN/HOOD", image: "/images/personalizar/QUEEN/HOOD/00.png" },
      { name: "Sweat", path: "/personalizar/QUEEN/SWEAT", image: "/images/personalizar/QUEEN/SWEAT/00.png" },
      { name: "Polo", path: "/personalizar/QUEEN/POLO", image: "/images/personalizar/QUEEN/POLO/Monaco Women_White_Front.jpg" },
      { name: "Manga Comprida", path: "/personalizar/QUEEN/MANGA CUMPRIDA", image: "/images/personalizar/QUEEN/MANGA CUMPRIDA/Bucharest Women_White_Front.jpg" },
      { name: "Zipp", path: "/personalizar/QUEEN/ZIPP", image: "/images/personalizar/QUEEN/ZIPP/00.png" },
      { name: "Polar Gama Women", path: "/personalizar/QUEEN/POLAR", image: "/images/personalizar/QUEEN/POLAR GAMA WOMEN/preto_f.jpg" },
    ],
  },
  {
    name: "Kid",
    subcategories: [
      { name: "T-Shirt", path: "/personalizar/KID/T-SHIRT", image: "/images/personalizar/KID/T-SHIRT/Ankara Kids_White_Front.jpg" },
      { name: "Calças", path: "/personalizar/KID/CALCAS", image: "/images/personalizar/KID/CALCAS/branco_f.jpg" },
      { name: "Manga Comprida", path: "/personalizar/KID/MANGA CUMPRIDA", image: "/images/personalizar/KID/MANGA CUMPRIDA/branco_f.jpg" },
      { name: "Polos", path: "/personalizar/KID/POLOS", image: "/images/personalizar/KID/POLOS/Adam kids_White_Front.jpg" },
      { name: "Hooded Kids", path: "/personalizar/KID/HOODEDKIDS", image: "/images/personalizar/KID/HOODEDKIDS/bc560103_00.jpg" },
      { name: "Sweat", path: "/personalizar/KID/SWEAT", image: "/images/personalizar/KID/SWEAT/00.png" },
      { name: "Snapback", path: "/personalizar/KID/SNAPBACK", image: "/images/personalizar/KID/SNAPBACK/11.png" },
      { name: "Zipp Kids", path: "/personalizar/KID/ZIPPKIDS", image: "/images/personalizar/KID/ZIPPKIDS/11.png" },
      { name: "Fraser", path: "/personalizar/KID/FRASER", image: "/images/personalizar/KID/FRASER/11.png" },
      { name: "Panama", path: "/personalizar/KID/PANAMA", image: "/images/personalizar/KID/PANAMA/00.png" },
    ],
  },
  {
    name: "Unisex",
    subcategories: [
      { name: "Cavas", path: "/personalizar/UNISEX/CAVAS", image: "/images/personalizar/UNISEX/CAVAS/Ibiza_White_Front.jpg" },
      { name: "Oversize", path: "/personalizar/UNISEX/OVERSIZE", image: "/images/personalizar/UNISEX/OVERSIZE/fjord_branco_f.jpg" },
      { name: "Sweat Scarda", path: "/personalizar/UNISEX/SWEAT SCARDA", image: "/images/personalizar/UNISEX/SWEAT SCARDA/branco_f.jpg" },
    ],
  },
  {
    name: "Chapéus",
    subcategories: [
      { name: "Basebol", path: "/personalizar/CHAPEUS/BASEBOL", image: "/images/personalizar/CHAPEUS/BASEBOL/11.png" },
      { name: "Boina", path: "/personalizar/CHAPEUS/BOINA", image: "/images/personalizar/CHAPEUS/BOINA/11.png" },
      { name: "Clássico", path: "/personalizar/CHAPEUS/CLASSICO", image: "/images/personalizar/CHAPEUS/CLASSICO/11.png" },
      { name: "Gola", path: "/personalizar/CHAPEUS/GOLA", image: "/images/personalizar/CHAPEUS/GOLA/11.png" },
      { name: "Gorro", path: "/personalizar/CHAPEUS/GORRO", image: "/images/personalizar/CHAPEUS/GORRO/11.png" },
      { name: "Panamá", path: "/personalizar/CHAPEUS/PANAMA", image: "/images/personalizar/CHAPEUS/PANAMA/11.png" },
      { name: "Panamá Curto", path: "/personalizar/CHAPEUS/PANAMACURTO", image: "/images/personalizar/CHAPEUS/PANAMACURTO/11.png" },
      { name: "Recy", path: "/personalizar/CHAPEUS/RECY", image: "/images/personalizar/CHAPEUS/RECY/11.png" },
      { name: "Snap Five", path: "/personalizar/CHAPEUS/SNAPFIVE", image: "/images/personalizar/CHAPEUS/SNAPFIVE/11.png" },
      { name: "Tradicional", path: "/personalizar/CHAPEUS/TRADICIONAL", image: "/images/personalizar/CHAPEUS/TRADICIONAL/11.png" },
      { name: "Whippy", path: "/personalizar/CHAPEUS/WHIPPY", image: "/images/personalizar/CHAPEUS/WHIPPY/96.png" },
      { name: "Zion", path: "/personalizar/CHAPEUS/ZION", image: "/images/personalizar/CHAPEUS/ZION/11.png" },
    ],
  },
];

// Format raw color labels from filenames into pretty labels.
export const prettyColorLabel = (raw: string) => {
  let s = raw.replace(/_/g, " ").replace(/\s+/g, " ").trim();
  const small = new Set(["de", "da", "do", "das", "dos", "e"]);
  s = s
    .split(" ")
    .map((w, i) => {
      const lw = w.toLowerCase();
      if (i > 0 && small.has(lw)) return lw;
      return lw.charAt(0).toUpperCase() + lw.slice(1);
    })
    .join(" ");
  return s
    .replace(/Medio/gi, "Médio")
    .replace(/Preto/gi, "Preto")
    .replace(/Cinza/gi, "Cinza")
    .replace(/Floresta/gi, "Floresta")
    .replace(/Marinho/gi, "Marinho");
};

export const WHATSAPP_PHONE = "351963601750";

export const VIEW_ORDER = ["Front", "Side", "Back"] as const;
export type View = (typeof VIEW_ORDER)[number];

export const isModelWithDensity = (cat?: string, model?: string) =>
  (model === "T-SHIRT" || model === "POLO") && (cat === "KING" || cat === "QUEEN");

export const isQueenPolarWithGama = (cat?: string, model?: string) =>
  cat === "QUEEN" && model === "POLAR";

// Parse filename like "Luanda_Apple Green_Front.jpg" or "Ankara_Alperce_F.jpg"
export const parseTeeName = (name: string) => {
  const m = name.match(/^([^_]+)_(.+)_(Front|Side|Back|F|L|C)\.[^.]+$/i);
  if (!m) return null;
  const raw = m[3].toLowerCase();
  const view: View =
    raw === "f" ? "Front" : raw === "l" ? "Side" : raw === "c" ? "Back" : (m[3] as View);
  return { brand: m[1], color: m[2], view };
};

// Parse filename like "preto_f.jpg" (POLAR GAMA WOMEN set)
export const parsePolarGWName = (name: string) => {
  const m = name.match(/^([a-zA-Z_]+)_(f|l|c)\.[^.]+$/);
  if (!m) return null;
  const view: View = m[2] === "f" ? "Front" : m[2] === "l" ? "Side" : "Back";
  const color = m[1].replace(/_/g, " ");
  return { color, view };
};

// Print/embroidery areas ---------------------------------------------------
//
// Each area is a real size in mm plus where it sits on the product photo, so
// the customize page can draw it as a green box over the image. Positions are
// percentages of the (square, product-centred) supplier photos.

export type PrintSide = "Frente" | "Trás";

const round5 = (n: number) => Math.round(n / 5) * 5;

export type PrintArea = {
  id: string;
  label: string;
  side: PrintSide;
  /** Size M, in mm. */
  widthMm: number;
  heightMm: number;
  centerX: number;
  top: number;
};

// Bigger garments take a bigger print, so each size scales the area (sizes come
// from the blank, see pricing.ts sizesForModel). The photo is always the same
// garment, so the green box visibly grows with the size. Above XL it stops
// growing: the embroidery frame has a maximum size. Kids' ages scale the kids'
// areas, which are drawn for about 8 years.
const SIZE_FACTOR: Record<string, number> = {
  XS: 0.75,
  S: 0.85,
  M: 1,
  L: 1.15,
  XL: 1.3,
  XXL: 1.3,
  "3XL": 1.3,
  "2 anos": 0.75,
  "4 anos": 0.82,
  "6 anos": 0.9,
  "8 anos": 1,
  "10 anos": 1.08,
  "12 anos": 1.16,
  "14 anos": 1.25,
};

/**
 * How a product family is embroidered and photographed.
 * `mmToPercent`: % of image width per mm, measured on the size-M photos
 * (adult tee: ~500mm chest spans ~36% of the image).
 * `sized`: false for one-size products (hats), which skip the size scaling.
 */
export type PrintProfile = {
  areas: PrintArea[];
  mmToPercent: number;
  sized: boolean;
};

const ADULT_AREAS: PrintArea[] = [
  { id: "peito", label: "Peito", side: "Frente", widthMm: 100, heightMm: 120, centerX: 58, top: 24 },
  { id: "frente-media", label: "Frente média", side: "Frente", widthMm: 240, heightMm: 300, centerX: 50, top: 24 },
  { id: "frente-grande", label: "Frente grande", side: "Frente", widthMm: 300, heightMm: 400, centerX: 50, top: 24 },
  { id: "nuca", label: "Nuca", side: "Trás", widthMm: 80, heightMm: 40, centerX: 50, top: 18 },
  { id: "costas-media", label: "Costas média", side: "Trás", widthMm: 260, heightMm: 320, centerX: 50, top: 22 },
  { id: "costas-grande", label: "Costas grande", side: "Trás", widthMm: 340, heightMm: 450, centerX: 50, top: 22 },
];

// Derive a family's areas from the adult set: smaller mm, shifted down.
const scaledAreas = (factor: number, topShift: number): PrintArea[] =>
  ADULT_AREAS.map((a) => ({
    ...a,
    widthMm: round5(a.widthMm * factor),
    heightMm: round5(a.heightMm * factor),
    top: a.top + topShift,
  }));

const ADULT: PrintProfile = { areas: ADULT_AREAS, mmToPercent: 36 / 500, sized: true };
// Women's cut: narrower body (~450mm) in the same frame, neckline a bit lower.
const QUEEN: PrintProfile = { areas: scaledAreas(0.9, 2), mmToPercent: 33 / 450, sized: true };
// Kids: ~380mm chest fills ~39% of the photo, collar sits lower in the frame.
const KID: PrintProfile = { areas: scaledAreas(0.7, 4), mmToPercent: 39 / 380, sized: true };
// Trousers: a single thigh area on the wearer's left leg.
const TROUSERS: PrintProfile = {
  areas: [{ id: "perna", label: "Perna", side: "Frente", widthMm: 80, heightMm: 80, centerX: 59, top: 27 }],
  mmToPercent: 32 / 300,
  sized: true,
};
// Hats are one size; the front panel is roughly the same spot in every photo.
const HAT: PrintProfile = {
  areas: [{ id: "chapeu-frente", label: "Painel frontal", side: "Frente", widthMm: 100, heightMm: 50, centerX: 48, top: 35 }],
  mmToPercent: 18 / 100,
  sized: false,
};

const KID_HATS = new Set(["SNAPBACK", "FRASER", "PANAMA"]);

export const printProfileFor = (cat?: string, model?: string): PrintProfile => {
  if (cat === "CHAPEUS" || (cat === "KID" && model && KID_HATS.has(model))) return HAT;
  if (cat === "KID" && model === "CALCAS") return TROUSERS;
  if (cat === "KID") return KID;
  if (cat === "QUEEN") return QUEEN;
  return ADULT;
};

export const DEFAULT_FRONT_AREA_ID = "frente-media";


// Real print size (mm) of an area for a garment size.
export const printAreaMm = (profile: PrintProfile, area: PrintArea, size: string) => {
  const f = profile.sized ? SIZE_FACTOR[size] ?? 1 : 1;
  return { width: round5(area.widthMm * f), height: round5(area.heightMm * f) };
};

// Box for an area as percentages of the square product image.
export const printAreaBox = (profile: PrintProfile, area: PrintArea, size: string) => {
  const mm = printAreaMm(profile, area, size);
  const width = mm.width * profile.mmToPercent;
  return { left: area.centerX - width / 2, top: area.top, width, height: mm.height * profile.mmToPercent };
};

export const VIEW_TO_SIDE: Partial<Record<View, PrintSide>> = { Front: "Frente", Back: "Trás" };

// Readable colour name for a single-photo product file: supplier code
// ("64.png", "bc560103_00.jpg") → COLOR_CODE_MAP, otherwise the file name
// split into words ("AzulAcinzentado.png" → "Azul Acinzentado").
export const simpleColorLabel = (file: string) => {
  const base = file.replace(/\.[^.]+$/, "").trim();
  const code = base.toUpperCase().match(/(?:^|_)([0-9A-Z]{2})(?:_\d+)?$/)?.[1];
  if (COLOR_CODE_MAP[base.toUpperCase()]) return COLOR_CODE_MAP[base.toUpperCase()];
  if (code && COLOR_CODE_MAP[code]) return COLOR_CODE_MAP[code];
  return prettyColorLabel(base.replace(/([a-z])([A-Z])/g, "$1 $2"));
};

// Fabric weights a model is sold in. T-shirts have a choice (photos live in
// one folder per weight); the polo comes in one weight, shown for information.
export type DensityOption = { value: string; label: string };
export const densityOptions = (cat?: string, model?: string): DensityOption[] => {
  if ((cat === "KING" || cat === "QUEEN") && model === "T-SHIRT")
    return [
      { value: "150", label: "150 g/m² — Luanda" },
      { value: "190", label: "190 g/m² — Ankara" },
    ];
  if ((cat === "KING" || cat === "QUEEN") && model === "POLO") return [{ value: "240", label: "240 g/m²" }];
  return [];
};

/** Sizes when a model has no blank data: adult S–XL, or one size for hats. */
export const ONE_SIZE = "Tamanho Único";
export const fallbackSizes = (profile: PrintProfile): string[] => (profile.sized ? ["S", "M", "L", "XL"] : [ONE_SIZE]);
