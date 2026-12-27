const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const { search, words, dist } = require('../search.js');
const ROWS = eval(fs.readFileSync(path.join(__dirname, '../data.js'), 'utf8') + ';ROWS');
const top = q => search(ROWS, q)[0]?.r.name;

test('dataset sanity', () => {
  assert.equal(ROWS.length, 600);
  assert.equal(new Set(ROWS.map(r => r.name)).size, 424);
});

test('typo and swapped letters', () => assert.match(top('Bluepeek Infar'), /^Bluepeak Infra/));
test('missing spaces', () => assert.match(top('bluepeakinfra'), /^Bluepeak Infra/));
test('former name', () => assert.strictEqual(search(ROWS, 'Everline Foods')[0].via, 'old'));
test('company number', () => assert.match(top('U63241UP2023PTC100000'), /^Chandika Textiles/));
test('LLPIN and names with digits', () => {
  const x = [{ name: '360 Ventures LLP', old_name: '', company_number: 'AAB-1234', status: 'Active' }];
  for (const q of ['AAB-1234', 'aab1234', '360 ventures']) assert.strictEqual(search(x, q).length, 1, q);
});
test('bad input', () => {
  for (const q of ['zzzz qqq', 'private limited', 'x'.repeat(500), '<img src=x>', '🔥🔥😀', '"; DROP TABLE companies;--'])
    assert.strictEqual(search(ROWS, q).length, 0, q);
});

// ---- seeded one-typo recall: top-10 ----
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

test('200 seeded one-typo queries: top-10 recall', () => {
  const rand = mulberry32(20261227);
  const names = [...new Set(ROWS.map(r => r.name))];
  const targets = [];
  while (targets.length < 200) {
    const name = names[Math.floor(rand() * names.length)];
    const w = words(name);
    if (w.length < 2) continue;
    const i = Math.floor(rand() * w.length);
    if (w[i].length < 4) continue;
    const q = [...w]; q[i] = typo(q[i], rand);
    targets.push({ q: q.join(' '), expect: name });
  }
  let hit = 0;
  const misses = [];
  for (const t of targets) {
    const out = search(ROWS, t.q).slice(0, 10);
    if (out.some(o => o.r.name === t.expect)) hit++;
    else misses.push(t);
  }
  console.log(`typo recall top-10: ${hit}/200`);
  if (misses.length) console.log('failures:', JSON.stringify(misses.slice(0, 20), null, 1));
  assert.ok(hit / 200 >= 0.9, `top-10 recall ${hit}/200 below 90%`);
});
