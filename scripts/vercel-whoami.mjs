#!/usr/bin/env node
/**
 * Connectivity check for VERCEL_TOKEN in .env.local.
 *
 *   npm run vercel:whoami
 *
 * Shows the token's user, the projects it can see and the latest production
 * deployment of each. See .env.example.
 */
const token = process.env.VERCEL_TOKEN;
const teamId = process.env.VERCEL_TEAM_ID;

if (!token) {
  console.error('\nVERCEL_TOKEN is not set.\nPut it in .env.local (see .env.example), then re-run.\n');
  process.exit(1);
}

const api = async (path) => {
  const url = new URL(`https://api.vercel.com${path}`);
  if (teamId) url.searchParams.set('teamId', teamId);
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  const body = await res.text();
  if (!res.ok) throw new Error(`HTTP ${res.status} ${body.slice(0, 200)}`);
  return JSON.parse(body);
};

// A team-scoped token cannot read the user or list teams; that is fine.
const optional = async (label, fn) => {
  try {
    await fn();
  } catch (err) {
    console.log(`  n/a   ${label.padEnd(13)} not allowed for this token (${err.message.slice(0, 40)}…)`);
  }
};

console.log('');
await optional('user', async () => {
  const { user } = await api('/v2/user');
  console.log(`  ok    user          ${user.username}`);
});
await optional('teams', async () => {
  const { teams } = await api('/v2/teams');
  for (const t of teams) console.log(`        team          ${t.slug}  ${t.id}`);
});
if (teamId) console.log(`        team id       ${teamId}`);

try {
  const { projects } = await api('/v9/projects?limit=50');
  console.log(`  ok    projects      ${projects.length} visible\n`);
  for (const p of projects) {
    const { deployments } = await api(`/v6/deployments?projectId=${p.id}&target=production&limit=1`);
    const d = deployments[0];
    const when = d ? new Date(d.created).toISOString().slice(0, 16).replace('T', ' ') : '-';
    console.log(`        ${p.name.padEnd(28)} ${p.id}  last prod: ${d?.state ?? '-'} ${when}`);
  }
  console.log('\nAll set.\n');
} catch (err) {
  console.log(`  FAIL  ${err.message}\n`);
  process.exit(1);
}
