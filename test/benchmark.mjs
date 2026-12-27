// Benchmark: search.js vs Fuse.js vs uFuzzy on the spec queries plus
// 200 seeded one-typo queries. Run: npm run bench
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import Fuse from 'fuse.js';
import uFuzzy from '@leeoniya/ufuzzy';

const require = createRequire(import.meta.url);
const { search, words } = require('../search.js');
const ROWS = eval(readFileSync(new URL('../data.js', import.meta.url), 'utf8') + ';ROWS');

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
const EXPECT = SPEC.map(() => null);
while (QUERIES.length < SPEC.length + 200) {
  const name = names[Math.floor(rand() * names.length)];
  const w = words(name);
  if (w.length < 2) continue;
  const i = Math.floor(rand() * w.length);
  if (w[i].length < 4) continue;
  const q = [...w]; q[i] = typo(q[i], rand);
  QUERIES.push(q.join(' ')); EXPECT.push(name);
}

const ours = q => search(ROWS, q).slice(0, 10).map(o => o.r.name);
const fuse = new Fuse(ROWS, { keys: ['name', 'old_name', 'company_number'], includeScore: true, threshold: 0.4, ignoreLocation: true });
const uf = new uFuzzy({ intraMode: 1, intraSub: 1, intraTrn: 1, intraDel: 1 });
const UF_HAY = ROWS.map(r => `${r.name} ${r.old_name} ${r.company_number}`);
const fuseRun = q => fuse.search(q).slice(0, 10).map(o => o.item.name);
const ufRun = q => (uf.search(UF_HAY, q)?.[0] || []).slice(0, 10).map(i => ROWS[i].name);

function bench(fn) {
  for (const q of QUERIES.slice(0, 20)) fn(q); // warm-up
  const times = QUERIES.map(q => { const t = performance.now(); fn(q); return performance.now() - t; });
  times.sort((a, b) => a - b);
  return { avg: times.reduce((a, b) => a + b, 0) / times.length, worst: times[times.length - 1] };
}

console.log(`rows=${ROWS.length} queries=${QUERIES.length}\n`);
console.log('engine            avg ms  worst ms  top-10 recall');
for (const [label, fn] of [['ours (search.js)', ours], ['Fuse.js 7.5.0', fuseRun], ['uFuzzy 1.0.19', ufRun]]) {
  const { avg, worst } = bench(fn);
  let hit = 0, total = 0;
  QUERIES.forEach((q, i) => {
    if (EXPECT[i] == null) return;
    total++;
    if (fn(q).includes(EXPECT[i])) hit++;
  });
  console.log(`${label.padEnd(16)} ${avg.toFixed(3).padStart(7)} ${worst.toFixed(1).padStart(9)}   ${hit}/${total}`);
}
