// Usage: KEENABLE_API_KEY=... node monitor-results.mjs [monitorId] [--all]
// Reads a Keenable monitor's results over REST (works for legacy v1 monitors, which the MCP
// get_deliveries tool can't read), flags companies already in ../logs/applied/applications.md,
// and saves everything to $JOBAPP_DIR/monitor-<id>.json. Prints only results not seen on an
// earlier run unless --all is given (state: $JOBAPP_DIR/monitor-<id>.seen.json).
import fs from 'fs';

const BASE = process.env.JOBAPP_DIR || new URL('../build', import.meta.url).pathname;
const args = process.argv.slice(2);
const ALL = args.includes('--all');
const id = args.find(a => !a.startsWith('--')) || 'mon_4b33d907e8e64d9e89e5d845';
const key = process.env.KEENABLE_API_KEY;
if (!key) { console.error('Set KEENABLE_API_KEY (your Keenable API key) in the environment.'); process.exit(2); }

// Fetch every page of results (newest first).
const results = [];
for (let cursor = null; ;) {
  const u = new URL(`https://api.keenable.ai/v1/monitors/${id}/results`);
  u.searchParams.set('limit', '100');
  if (cursor) u.searchParams.set('cursor', cursor);
  const r = await fetch(u, { headers: { 'X-API-Key': key } });
  if (!r.ok) { console.error(`HTTP ${r.status}: ${(await r.text()).slice(0, 300)}`); process.exit(1); }
  const page = await r.json();
  results.push(...(page.data || []));
  if (!page.has_more || !page.next_cursor) break;
  cursor = page.next_cursor;
}

// Companies already applied to or deliberately skipped (from the log's tables and "not applied" notes).
const logTxt = fs.readFileSync(new URL('../logs/applied/applications.md', import.meta.url), 'utf8');
const applied = new Set();
for (const line of logTxt.split('\n')) {
  const cells = line.split('|').map(s => s.trim());
  if (cells.length > 4 && cells[2] && !/^(-+|Company)$/.test(cells[2])) applied.add(cells[2].toLowerCase());
}
const norm = s => (s || '').toLowerCase();
const dupeOf = r => {
  const hay = norm(`${r.title} ${r.url} ${r.summary || ''}`);
  for (const c of applied) {
    const core = c.replace(/\b(oy|ab|inc|ltd|gmbh|solutions|technologies|computers|quantum)\b/g, '').replace(/[^a-z0-9 ]/g, ' ').trim();
    if (core.length >= 3 && new RegExp(`\\b${core.split(/\s+/)[0]}\\b`).test(hay)) return c;
  }
  return null;
};

const seenFile = `${BASE}/monitor-${id}.seen.json`;
const seen = new Set(fs.existsSync(seenFile) ? JSON.parse(fs.readFileSync(seenFile)) : []);
const rows = results.map(r => ({ ...r, dupe: dupeOf(r), isNew: !seen.has(r.id || r.url) }));
fs.writeFileSync(`${BASE}/monitor-${id}.json`, JSON.stringify(rows, null, 1));
fs.writeFileSync(seenFile, JSON.stringify([...new Set([...seen, ...results.map(r => r.id || r.url)])]));

const show = ALL ? rows : rows.filter(r => r.isNew);
console.log(`${results.length} results, ${rows.filter(r => r.isNew).length} new since last run${ALL ? ' (showing all)' : ''}`);
for (const r of show) {
  const when = (r.published_at || '').slice(0, 10);
  console.log(`${r.dupe ? 'DUPE(' + r.dupe + ')' : 'NEW      '} | ${when} | ${(r.title || '').slice(0, 90)} | ${r.url}`);
}
