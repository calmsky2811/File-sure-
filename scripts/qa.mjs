// QA pass: screenshots + layout checks at 320/390/768/1440 in day and night themes.
// Run: node scripts/qa.mjs  (server must be running, default http://localhost:8901)
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';

const BASE = process.env.BASE || 'http://localhost:8901';
const OUT = new URL('../qa/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
});

let failures = 0;
const check = (ok, label) => { console.log(`${ok ? 'PASS' : 'FAIL'} ${label}`); if (!ok) failures++; };

for (const theme of ['day', 'night']) {
  for (const w of [320, 390, 768, 1440]) {
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: 900 });
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    await page.goto(`${BASE}/?q=Bluepeek%20Infar&theme=${theme}`, { waitUntil: 'networkidle0' });
    await page.evaluate(t => { localStorage.theme = t; document.documentElement.dataset.theme = t; }, theme);
    await page.reload({ waitUntil: 'networkidle0' });
    await page.waitForFunction(() => document.querySelectorAll('#list li').length > 0);

    const m = await page.evaluate(() => ({
      scrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth,
      count: document.getElementById('count').textContent,
      theme: document.documentElement.dataset.theme,
      bg: getComputedStyle(document.body).backgroundColor,
    }));
    check(m.scrollW <= m.innerW, `${theme} ${w}px no horizontal scroll (${m.scrollW}<=${m.innerW})`);
    check(m.count.includes('of 3'), `${theme} ${w}px query returns 3 (${m.count})`);
    check(m.theme === theme, `${theme} ${w}px theme applied`);
    check(errors.length === 0, `${theme} ${w}px no page errors${errors.length ? ': ' + errors[0] : ''}`);
    await page.screenshot({ path: `${OUT}${theme}-${w}.png`, fullPage: true });
    await page.close();
  }
}

// keyboard + URL state + pagination (10/page)
{
  const page = await browser.newPage();
  await page.setViewport({ width: 768, height: 900 });
  await page.goto(BASE, { waitUntil: 'networkidle0' });
  await page.waitForFunction(() => document.querySelectorAll('#list li').length === 10);
  check(await page.evaluate(() => document.querySelectorAll('#list > li:not(.empty)').length) === 10, '10 results per page');
  check((await page.evaluate(() => document.getElementById('pages').textContent)).includes('60'), 'numbered pagination shows page count');
  await page.keyboard.press('/');
  check(await page.evaluate(() => document.activeElement.id === 'q'), '"/" focuses search');
  await page.keyboard.type('Everline Foods');
  await page.waitForFunction(() => document.getElementById('count').textContent.includes('of 1'));
  check(page.url().includes('q=Everline'), 'URL keeps q');
  await page.keyboard.press('Escape');
  check(await page.evaluate(() => document.getElementById('q').value === ''), 'Esc clears query');
  // theme toggle via keyboard
  await page.keyboard.press('Tab');
  const themed = await page.evaluate(() => document.documentElement.dataset.theme);
  await page.close();
}

// theme toggle click switches + persists
{
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844 });
  await page.goto(BASE, { waitUntil: 'networkidle0' });
  await page.waitForFunction(() => document.querySelectorAll('#list li').length > 0);
  const before = await page.evaluate(() => document.documentElement.dataset.theme);
  await page.click('#theme');
  await new Promise(r => setTimeout(r, 800));
  const after = await page.evaluate(() => ({ t: document.documentElement.dataset.theme, saved: localStorage.theme }));
  check(after.t !== before && after.saved === after.t, `theme toggle ${before} -> ${after.t} persisted`);
  await page.screenshot({ path: `${OUT}toggle-${after.t}.png` });
  await page.close();
}

// filter-hidden count message
{
  const page = await browser.newPage();
  await page.setViewport({ width: 768, height: 900 });
  await page.goto(`${BASE}/?q=Bluepeak%20Infra&status=Strike%20Off`, { waitUntil: 'networkidle0' });
  await page.waitForFunction(() => document.querySelector('#list .empty') || document.querySelectorAll('#list li').length);
  const txt = await page.evaluate(() => document.getElementById('list').textContent);
  check(/hidden by filters/.test(txt), 'filter-hidden count shown');
  await page.close();
}

await browser.close();
console.log(failures ? `\n${failures} FAILURES` : '\nALL PASS');
process.exit(failures ? 1 : 0);
