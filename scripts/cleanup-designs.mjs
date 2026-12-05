#!/usr/bin/env node
/**
 * Deletes old design uploads from the customize-designs bucket (FREAK CARD
 * Supabase). Every file the Personalizar page uploads stays there, including
 * those from orders that were never paid, so clear them out now and then.
 *
 *   node --env-file-if-exists=.env.local scripts/cleanup-designs.mjs            # dry run: list files older than 60 days
 *   node --env-file-if-exists=.env.local scripts/cleanup-designs.mjs --days 30
 *   node --env-file-if-exists=.env.local scripts/cleanup-designs.mjs --execute  # delete them
 *
 * Needs SUPABASE_SECRET_KEY (local only, never on Vercel). Before deleting,
 * make sure every paid order from that period has been made: the design path
 * is in the Stripe payment's metadata (custom_N).
 */
const URL_ = 'https://ckqhzjicmtbowuikrerw.supabase.co/storage/v1';
const BUCKET = 'customize-designs';
const key = process.env.SUPABASE_SECRET_KEY;
if (!key) {
  console.error('SUPABASE_SECRET_KEY is not set (put it in .env.local).');
  process.exit(1);
}
const daysArg = process.argv.indexOf('--days');
const days = daysArg > -1 ? Number(process.argv[daysArg + 1]) : 60;
const execute = process.argv.includes('--execute');
const headers = { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;

const list = async (prefix) => {
  const r = await fetch(`${URL_}/object/list/${BUCKET}`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ prefix, limit: 1000, sortBy: { column: 'created_at', order: 'asc' } }),
  });
  if (!r.ok) throw new Error(`list ${prefix}: ${r.status} ${await r.text()}`);
  return r.json();
};

const old = [];
for (const folder of await list('pending/')) {
  // Folders (one per upload) have no id; their files do.
  for (const file of await list(`pending/${folder.name}/`)) {
    if (file.id && new Date(file.created_at).getTime() < cutoff) old.push(`pending/${folder.name}/${file.name}`);
  }
}

console.log(`${old.length} design file(s) older than ${days} days.`);
old.forEach((p) => console.log('  ' + p));
if (!execute || old.length === 0) {
  if (old.length) console.log('Dry run. Add --execute to delete them.');
  process.exit(0);
}
for (let i = 0; i < old.length; i += 100) {
  const r = await fetch(`${URL_}/object/${BUCKET}`, { method: 'DELETE', headers, body: JSON.stringify({ prefixes: old.slice(i, i + 100) }) });
  if (!r.ok) throw new Error(`delete: ${r.status} ${await r.text()}`);
}
console.log('Deleted.');
