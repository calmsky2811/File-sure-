import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { search, words } from '../search.js';

const ROWS = readFileSync(new URL('../data/companies.csv', import.meta.url), 'utf8')
  .trim().split('\n').slice(1)
  .map(l => {
    const [company_number, name, old_name, state, incorporated, status, paid_up_capital_inr] = l.split(',');
    return { company_number, name, old_name, state, incorporated, status, paid_up_capital_inr };
  });

const top = (q, n = 5) => search(ROWS, q).slice(0, n);
const names = out => out.map(o => o.r.name);

test('dataset sanity', () => {
  assert.equal(ROWS.length, 600);
});

test('"Bluepeek Infar" returns the three Bluepeak Infra companies', () => {
  const out = top('Bluepeek Infar', 3);
  assert.equal(out.length, 3);
  for (const o of out) assert.match(o.r.name, /^Bluepeak Infra/);
});

test('"bluepeakinfra" returns the same three', () => {
  const out = top('bluepeakinfra', 3);
  assert.equal(out.length, 3);
  for (const o of out) assert.match(o.r.name, /^Bluepeak Infra/);
});

test('"Everline Foods" returns Quillon Agro India via former name', () => {
  const [first, ...rest] = top('Everline Foods');
  assert.equal(first.r.name, 'Quillon Agro India Private Limited');
  assert.equal(first.via, 'old');
  assert.equal(first.r.old_name, 'Everline Foods Pvt Ltd');
});

test('company number returns Chandika Textiles first, including one wrong digit', () => {
  const exact = top('U63241UP2023PTC100000');
  assert.equal(exact[0].r.name, 'Chandika Textiles Private Limited');
  assert.equal(exact[0].via, 'id');
  const typo = top('U63241UP2023PTC100001');
  assert.equal(typo[0].r.name, 'Chandika Textiles Private Limited');
});

test('"Chandka Textiles" returns Chandika Textiles', () => {
  const out = top('Chandka Textiles');
  assert.match(out[0].r.name, /^Chandika Textiles/);
});

test('junk and hostile inputs do not crash and return nothing', () => {
  for (const q of ['zzzz qqq', '', '   ', 'private limited', 'pvt ltd llp opc',
    '<img onerror=alert(1)>', '🔥🔥🔥 😀', 'a'.repeat(500), '"; DROP TABLE companies;--']) {
    const out = search(ROWS, q);
    assert.ok(Array.isArray(out));
  }
  assert.equal(top('zzzz qqq').length, 0);
  assert.equal(top('private limited').length, 0);
  assert.equal(top('<img onerror=alert(1)>').length, 0);
});

// ---- seeded one-typo recall ----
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
  const op = Math.floor(rand() * 3);
  const i = Math.floor(rand() * word.length);
  if (op === 0) return word.slice(0, i) + CHARS[Math.floor(rand() * 26)] + word.slice(i + 1); // substitute
  if (op === 1) return word.slice(0, i) + CHARS[Math.floor(rand() * 26)] + word.slice(i);   // insert
  return word.slice(0, i) + word.slice(i + 1);                                                // delete
}

test('200 seeded one-typo queries: top-5 recall', () => {
  const rand = mulberry32(20261227);
  const names = [...new Set(ROWS.map(r => r.name))];
  const targets = [];
  while (targets.length < 200) {
    const name = names[Math.floor(rand() * names.length)];
    const w = words(name);
    if (w.length < 2) continue;
    const i = Math.floor(rand() * w.length);
    if (w[i].length < 4) continue; // keep the typo detectable
    const q = [...w]; q[i] = typo(q[i], rand);
    targets.push({ q: q.join(' '), expect: name });
  }
  let hit1 = 0, hit5 = 0;
  const misses = [];
  for (const t of targets) {
    const out = top(t.q, 5);
    const namesHit = new Set(out.map(o => o.r.name));
    if (namesHit.has(t.expect)) hit5++; else misses.push(t);
    if (out[0]?.r.name === t.expect) hit1++;
  }
  console.log(`typo recall: top-1 ${hit1}/200, top-5 ${hit5}/200`);
  if (misses.length) console.log('misses:', misses.slice(0, 10));
  assert.ok(hit5 / 200 >= 0.9, `top-5 recall ${hit5}/200 below 90%`);
});
