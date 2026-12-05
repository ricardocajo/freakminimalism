#!/usr/bin/env node
/**
 * Connectivity check for the FREAK CARD Supabase credentials in .env.local.
 *
 *   npm run supabase:whoami
 *
 * Probes whichever of SUPABASE_ACCESS_TOKEN (Management API) and
 * SUPABASE_SECRET_KEY (data API) is set. See .env.example.
 */
const ref = process.env.SUPABASE_PROJECT_REF || 'ckqhzjicmtbowuikrerw';
const token = process.env.SUPABASE_ACCESS_TOKEN;
const secret = process.env.SUPABASE_SECRET_KEY;

if (!token && !secret) {
  console.error(
    '\nNeither SUPABASE_ACCESS_TOKEN nor SUPABASE_SECRET_KEY is set.\n' +
      'Put at least one in .env.local (see .env.example), then re-run.\n',
  );
  process.exit(1);
}

let failed = false;
const report = (ok, label, detail) => {
  if (!ok) failed = true;
  console.log(`  ${ok ? 'ok  ' : 'FAIL'}  ${label.padEnd(26)} ${detail}`);
};

const getJson = async (url, headers) => {
  const res = await fetch(url, { headers });
  const body = await res.text();
  if (!res.ok) throw new Error(`HTTP ${res.status} ${body.slice(0, 200)}`);
  return body ? JSON.parse(body) : null;
};

console.log(`\nSupabase project ${ref}\n`);

if (token) {
  const auth = { Authorization: `Bearer ${token}` };
  try {
    const project = await getJson(`https://api.supabase.com/v1/projects/${ref}`, auth);
    report(true, 'access token: project', `${project.name} (${project.region}, ${project.status})`);
  } catch (err) {
    report(false, 'access token: project', err.message);
  }
  try {
    const res = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
      method: 'POST',
      headers: { ...auth, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: 'select count(*)::int as n from public.purchases' }),
    });
    const body = await res.text();
    if (!res.ok) throw new Error(`HTTP ${res.status} ${body.slice(0, 200)}`);
    report(true, 'access token: SQL', `public.purchases has ${JSON.parse(body)[0]?.n} rows`);
  } catch (err) {
    report(false, 'access token: SQL', err.message);
  }
} else {
  console.log('  skip  access token              SUPABASE_ACCESS_TOKEN not set');
}

if (secret) {
  try {
    const rows = await getJson(
      `https://${ref}.supabase.co/rest/v1/purchases?select=id&limit=1`,
      { apikey: secret, ...(secret.startsWith('eyJ') ? { Authorization: `Bearer ${secret}` } : {}) },
    );
    report(true, 'secret key: data API', `read purchases (${rows.length} row sample)`);
  } catch (err) {
    report(false, 'secret key: data API', err.message);
  }
} else {
  console.log('  skip  secret key                SUPABASE_SECRET_KEY not set');
}

console.log(failed ? '\nSome checks failed.\n' : '\nAll set.\n');
process.exit(failed ? 1 : 0);
