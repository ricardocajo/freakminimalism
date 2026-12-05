#!/usr/bin/env node
/**
 * Imports docs/catalogue-data.xlsx into src/data/catalogue.generated.ts:
 * thread colours, blanks (sizes, colours you can sell, base price, surcharges),
 * embroidery prices and tiers, patch prices and lead times.
 *
 *   npm run catalogue:import
 *
 * Blank colours come from the supplier photos in public/images/personalizar
 * (labelled exactly as the Personalizar page shows them) narrowed to the
 * spreadsheet's "Colours you can sell". Their names in PT/EN/ES come from
 * src/data/colour-names.json; the script lists any colour missing there.
 *
 * The "Products" tab is not imported: per-product settings (edition, blank,
 * thread colours) live in src/data/products.ts.
 */
import fs from 'node:fs';
import path from 'node:path';
import { stripTypeScriptTypes } from 'node:module';
import ExcelJS from 'exceljs';

const ROOT = path.resolve(import.meta.dirname, '..');
const XLSX = path.join(ROOT, 'docs/catalogue-data.xlsx');
const OUT = path.join(ROOT, 'src/data/catalogue.generated.ts');
const PHOTOS = path.join(ROOT, 'public/images/personalizar');
const SWATCHES = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/app/customize/swatches.json'), 'utf8'));
const NAMES = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/colour-names.json'), 'utf8'));

// Reuse the page's own photo-name parsing so labels match what customers see.
async function loadTs(file, names) {
  const src = fs.readFileSync(path.join(ROOT, file), 'utf8').replace(/^\s*import[^\n]*\n/gm, '');
  const js = stripTypeScriptTypes(src).replace(/^export const/gm, 'const').replace(/^export /gm, '') + `\nexport { ${names.join(', ')} };`;
  return import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));
}
const data = await loadTs('src/app/customize/data.ts', [
  'CATEGORIES', 'parseTeeName', 'parsePolarGWName', 'prettyColorLabel', 'simpleColorLabel',
]);

const problems = [];
const slug = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const text = (v) => {
  if (v === null || v === undefined) return '';
  if (typeof v === 'object') return String(v.result ?? v.text ?? (v.richText ? v.richText.map((r) => r.text).join('') : ''));
  return String(v);
};
const list = (v) => text(v).split(',').map((s) => s.trim()).filter(Boolean);
const euros = (v, where) => {
  const s = text(v).replace(',', '.').replace('€', '').trim();
  if (!s) return null;
  const n = Number(s);
  if (!Number.isFinite(n) || n < 0) {
    problems.push(`${where}: "${text(v)}" is not a price`);
    return null;
  }
  return Math.round(n * 100);
};

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);
/** Data rows of a tab: after the header row, skipping example (italic) and empty rows. */
const rows = (name, headerRow) => {
  const out = [];
  wb.getWorksheet(name).eachRow((row, n) => {
    if (n <= headerRow || row.getCell(1).font?.italic || !text(row.getCell(1).value).trim()) return;
    out.push({ n, cell: (i) => row.getCell(i).value });
  });
  return out;
};

// ---- Thread colours ----
const threadColors = [];
for (const r of rows('Thread colours', 1)) {
  const [id, pt, en, es, hex] = [1, 2, 3, 4, 5].map((i) => text(r.cell(i)).trim());
  if (!/^[a-z0-9-]+$/i.test(id)) { problems.push(`Thread colours row ${r.n}: id "${id}" must be letters/numbers only`); continue; }
  if (!/^#[0-9a-f]{6}$/i.test(hex)) { problems.push(`Thread colours row ${r.n}: hex "${hex}" is not like #A1B2C3`); continue; }
  if (threadColors.some((t) => t.id === id)) { problems.push(`Thread colours row ${r.n}: id "${id}" is repeated`); continue; }
  threadColors.push({ id, pt: pt || id, en: en || pt || id, es: es || pt || id, hex: hex.toUpperCase() });
}

// ---- Colours each blank's photos come in (label as the page shows it + swatch) ----
function photoColours(category, sub, density) {
  const [, catDir, modelDir] = sub.path.split('/').filter(Boolean);
  let dir = path.join(catDir, modelDir);
  if (density && fs.existsSync(path.join(PHOTOS, dir, density))) dir = path.join(dir, density);
  else if (catDir === 'QUEEN' && modelDir === 'POLAR') dir = path.join(catDir, 'POLAR GAMA WOMEN');
  const abs = path.join(PHOTOS, dir);
  if (!fs.existsSync(abs)) return [];
  const files = fs.readdirSync(abs).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
  const swatch = (f) => SWATCHES[`${dir.split(path.sep).join('/')}/${f}`];
  const out = new Map();
  // Same order as useGarmentPhotos: the Queen polar set and any folder with a
  // "colour_view" file ("preto_f.jpg") use that naming for every file.
  const gwMode = (catDir === 'QUEEN' && modelDir === 'POLAR') || files.some((f) => data.parsePolarGWName(f) && !data.parseTeeName(f));
  const teeMode = !gwMode && files.some((f) => data.parseTeeName(f));
  if (gwMode || teeMode) {
    const parse = gwMode ? data.parsePolarGWName : data.parseTeeName;
    for (const f of files) {
      const p = parse(f);
      if (!p) continue;
      const label = data.prettyColorLabel(p.color);
      const prev = out.get(label);
      if (!prev || (p.view === 'Front' && swatch(f))) out.set(label, swatch(f) ?? prev ?? '#808080');
    }
  } else {
    for (const f of files) {
      const label = data.simpleColorLabel(f);
      if (/^[0-9a-z]{1,3}$/i.test(label) || /^bc560103/i.test(label)) continue; // supplier code without a name
      if (!out.has(label)) out.set(label, swatch(f) ?? '#808080');
    }
  }
  return [...out].map(([id, hex]) => ({ id, hex })).sort((a, b) => a.id.localeCompare(b.id, 'pt'));
}

const subs = new Map(); // blank id -> photos
for (const cat of data.CATEGORIES) {
  for (const sub of cat.subcategories) {
    const isTee = sub.path.endsWith('/T-SHIRT') && (cat.name === 'King' || cat.name === 'Queen');
    for (const d of isTee ? ['150', '190'] : [null]) {
      subs.set(slug(`${cat.name}-${sub.name}`) + (d ? `-${d}` : ''), photoColours(cat, sub, d));
    }
  }
}

// ---- Blanks ----
const blanks = {};
const missingNames = new Set();
for (const r of rows('Blanks', 2)) {
  const id = text(r.cell(1)).trim();
  const where = `Blanks row ${r.n} (${id})`;
  const photos = subs.get(id);
  if (!photos) { problems.push(`${where}: no model with this id on the Personalizar page`); continue; }
  const sell = list(r.cell(5)).filter((c) => !/^code /i.test(c));
  let colors = photos;
  if (sell.length) {
    const wanted = new Set(sell.map((c) => slug(data.prettyColorLabel(c))));
    colors = photos.filter((c) => wanted.has(slug(c.id)));
    const found = new Set(colors.map((c) => slug(c.id)));
    for (const c of sell) if (!found.has(slug(data.prettyColorLabel(c)))) problems.push(`${where}: colour "${c}" has no photo`);
  }
  for (const c of colors) if (!NAMES[c.id]) missingNames.add(c.id);
  for (const lang of ['pt', 'en', 'es']) {
    const seen = new Map();
    for (const c of colors) {
      const name = NAMES[c.id]?.[lang];
      if (name && seen.has(name)) problems.push(`${where}: "${seen.get(name)}" and "${c.id}" both read "${name}" (${lang}) in colour-names.json`);
      seen.set(name, c.id);
    }
  }
  const sizes = list(r.cell(6));
  if (!sizes.length) problems.push(`${where}: no sizes`);
  const surcharge = {};
  for (const part of list(r.cell(8))) {
    const m = part.match(/^(.+?)\s*\+\s*([\d.,]+)$/);
    if (!m) { problems.push(`${where}: surcharge "${part}" should look like "XXL +2"`); continue; }
    if (!sizes.includes(m[1].trim())) problems.push(`${where}: surcharge size "${m[1]}" is not one of its sizes`);
    surcharge[m[1].trim()] = Math.round(Number(m[2].replace(',', '.')) * 100);
  }
  blanks[id] = {
    sizes,
    colors,
    baseCents: euros(r.cell(7), where),
    surchargeCents: surcharge,
    online: !/^n/i.test(text(r.cell(9)).trim()),
  };
}

// ---- Embroidery ----
const tierCents = {};
const areaTier = {};
wb.getWorksheet('Embroidery').eachRow((row, n) => {
  const a = text(row.getCell(1).value).trim();
  if (['small', 'medium', 'large'].includes(a) && n < 8) {
    const c = euros(row.getCell(3).value, `Embroidery row ${n}`);
    if (c !== null) tierCents[a] = c;
  } else if (n > 8 && a) {
    const tier = text(row.getCell(6).value).trim().toLowerCase();
    if (['small', 'medium', 'large'].includes(tier)) areaTier[a] = tier;
    else problems.push(`Embroidery row ${n}: tier "${tier}" must be small, medium or large`);
  }
});

// ---- Patches ----
const breaks = [];
const pws = wb.getWorksheet('Patches');
pws.getRow(2).eachCell((c, i) => {
  const m = text(c.value).match(/(\d+)\+/);
  if (i > 1 && m) breaks.push({ col: i, minQty: Number(m[1]) });
});
const patchPrices = [];
for (const r of rows('Patches', 2)) {
  const maxSideMm = Number(text(r.cell(1)));
  if (!Number.isFinite(maxSideMm) || maxSideMm <= 0) continue; // a note row
  const byQuantity = breaks
    .map((b) => ({ minQty: b.minQty, cents: euros(r.cell(b.col), `Patches row ${r.n}`) }))
    .filter((q) => q.cents !== null);
  if (byQuantity.length) patchPrices.push({ maxSideMm, byQuantity });
}
patchPrices.sort((a, b) => a.maxSideMm - b.maxSideMm);

// ---- Settings ----
const settings = {};
wb.getWorksheet('Settings').eachRow((row, n) => {
  if (n > 1) settings[text(row.getCell(1).value).trim()] = text(row.getCell(2).value).trim();
});
const days = (key) => {
  const v = Number(settings[key]);
  return Number.isFinite(v) && v > 0 ? v : null;
};
const madeToOrderDays = days('Working days until a made-to-order catalogue piece ships');
const customDays = days('Working days until a customised piece ships');
const freeShipping = Number(settings['Free shipping from (€)']);
if (freeShipping && freeShipping !== 100) problems.push(`Settings: free shipping is ${freeShipping} €, but src/lib/shop.ts says 100 €: change FREE_SHIPPING_THRESHOLD_CENTS there`);

// ---- Write ----
const json = (v) => JSON.stringify(v, null, 2);
fs.writeFileSync(OUT, `// GENERATED by scripts/import-catalogue.mjs from docs/catalogue-data.xlsx.
// Don't edit by hand: change the spreadsheet and run \`npm run catalogue:import\`.

export const THREAD_COLOR_DATA: { id: string; pt: string; en: string; es: string; hex: string }[] = ${json(threadColors)};

export const BLANK_DATA: Record<
  string,
  {
    sizes: string[];
    colors: { id: string; hex: string }[];
    baseCents: number | null;
    surchargeCents: Record<string, number>;
    online: boolean;
  }
> = ${json(blanks)};

export const EMBROIDERY_TIER_DATA: Record<string, number> = ${json(tierCents)};

export const AREA_TIER_DATA: Record<string, string> = ${json(areaTier)};

export const PATCH_PRICE_DATA: { maxSideMm: number; byQuantity: { minQty: number; cents: number }[] }[] = ${json(patchPrices)};

export const MADE_TO_ORDER_DAYS_DATA: number | null = ${madeToOrderDays};

export const CUSTOM_DAYS_DATA: number | null = ${customDays};
`);

console.log(`Wrote ${path.relative(ROOT, OUT)}:`);
console.log(`  ${threadColors.length} thread colours, ${Object.keys(blanks).length} blanks (${Object.values(blanks).filter((b) => b.online && b.baseCents !== null).length} sold online), ${patchPrices.length} patch sizes`);
console.log(`  embroidery ${json(tierCents).replace(/\s+/g, ' ')}, lead times ${madeToOrderDays} / ${customDays} working days`);
for (const id of subs.keys()) if (!blanks[id]) console.log(`  note: model "${id}" has no row in Blanks (stays WhatsApp-only)`);
if (missingNames.size) {
  console.log(`\n${missingNames.size} colour(s) need PT/EN/ES names in src/data/colour-names.json:`);
  for (const c of missingNames) console.log(`  ${JSON.stringify(c)}`);
}
if (problems.length) {
  console.log(`\n${problems.length} problem(s) in the spreadsheet:`);
  for (const p of problems) console.log('  ' + p);
  process.exitCode = 1;
}
