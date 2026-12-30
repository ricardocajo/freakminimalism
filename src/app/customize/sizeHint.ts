// Everyday things to compare an embroidery with, by area in mm².
const REFERENCES = [
  { key: "card", area: 85 * 55 },
  { key: "postcard", area: 148 * 105 },
  { key: "a5", area: 210 * 148 },
  { key: "a4", area: 297 * 210 },
  { key: "a3", area: 420 * 297 },
] as const;

/** Locale key (customize.sizeHints.*) of the everyday object closest in size. */
export function sizeHintKey(widthMm: number, heightMm: number): (typeof REFERENCES)[number]["key"] {
  const area = widthMm * heightMm;
  const distance = (reference: number) => Math.abs(Math.log(reference / area));
  return REFERENCES.reduce((best, r) => (distance(r.area) < distance(best.area) ? r : best)).key;
}
