// Benchmark: our search.js vs Fuse.js vs uFuzzy on the spec queries plus
// 200 seeded one-typo queries. Run: node test/benchmark.mjs
import { readFileSync } from 'node:fs';
import Fuse from 'fuse.js';
import uFuzzy from '@leeoniya/ufuzzy';
import { search, words } from '../search.js';

const ROWS = readFileSync(new URL('../data/companies.csv', import.meta.url), 'utf8')
  .trim().split('\n').slice(1)
  .map(l => {
    const [company_number, name, old_name, state, incorporated, status, paid_up_capital_inr] = l.split(',');
    return { company_number, name, old_name, state, incorporated, status, paid_up_capital_inr };
  });

const SPEC = ['Bluepeek Infar', 'bluepeakinfra', 'Everline Foods', 'U63241UP2023PTC100000',
  'U63241UP2023PTC100001', 'Chandka Textiles', 'zzzz qqq', ''];

function mulberry32(seed) {
  return () => {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const CHARS = 'abcdefghijklmnopqrstuvwxyz';
function typo(word, rand) {
  const op = Math.floor(rand() * 3), i = Math.floor(rand() * word.length);
  if (op === 0) return word.slice(0, i) + CHARS[Math.floor(rand() * 26)] + word.slice(i + 1);
  if (op === 1) return word.slice(0, i) + CHARS[Math.floor(rand() * 26)] + word.slice(i);
  return word.slice(0, i) + word.slice(i + 1);
}
const rand = mulberry32(20261227);
const names = [...new Set(ROWS.map(r => r.name))];
const QUERIES = [...SPEC];
while (QUERIES.length < SPEC.length + 200) {
  const name = names[Math.floor(rand() * names.length)];
  const w = words(name);
  if (w.length < 2) continue;
  const i = Math.floor(rand() * w.length);
  if (w[i].length < 4) continue;
  const q = [...w]; q[i] = typo(q[i], rand);
  QUERIES.push(q.join(' '));
}

// engines ------------------------------------------------------------------
const ours = q => search(ROWS, q).slice(0, 5).map(o => o.r.name);
const fuse = new Fuse(ROWS, {
  keys: ['name', 'old_name', 'company_number'],
  includeScore: true, threshold: 0.4, ignoreLocation: true,
});
const uf = new uFuzzy({ intraMode: 1, intraSub: 1, intraTrn: 1, intraDel: 1 });
const UF_HAY = ROWS.map(r => `${r.name} ${r.old_name} ${r.company_number}`);
const fuseRun = q => fuse.search(q).slice(0, 5).map(o => o.item.name);
const ufRun = q => {
  const idx = uf.search(UF_HAY, q)?.[0] || [];
  return idx.slice(0, 5).map(i => ROWS[i].name);
};

// measure ------------------------------------------------------------------
function bench(fn, label) {
  // warmup
  for (const q of QUERIES.slice(0, 20)) fn(q);
  const t0 = performance.now();
  const results = QUERIES.map(q => fn(q));
  const ms = (performance.now() - t0) / QUERIES.length;
  // recall: a query "hits" if its own expected name is in top-5 — for typo
  // queries the expected name is reconstructed the same way as the test.
  return { label, ms, results };
}

// rebuild expectations aligned with QUERIES order
const EXPECT = SPEC.map(() => null);
{
  const rand2 = mulberry32(20261227);
  const names2 = [...new Set(ROWS.map(r => r.name))];
  let n = 0;
  while (n < 200) {
    const name = names2[Math.floor(rand2() * names2.length)];
    const w = words(name);
    if (w.length < 2) continue;
    const i = Math.floor(rand2() * w.length);
    if (w[i].length < 4) continue;
    const q = [...w]; q[i] = typo(q[i], rand2);
    EXPECT.push(name); n++;
  }
}

const engines = [
  ['ours (search.js)', ours],
  ['Fuse.js 7.5.0', fuseRun],
  ['uFuzzy 1.0.19', ufRun],
];

console.log(`rows=${ROWS.length} queries=${QUERIES.length}\n`);
console.log('engine            avg ms/query  top-5 recall (typo set)');
for (const [label, fn] of engines) {
  const { ms, results } = bench(fn, label);
  let hit = 0, total = 0;
  results.forEach((namesHit, i) => {
    if (EXPECT[i] == null) return;
    total++;
    if (namesHit.includes(EXPECT[i])) hit++;
  });
  console.log(`${label.padEnd(16)} ${ms.toFixed(3).padStart(10)}   ${hit}/${total}`);
}
