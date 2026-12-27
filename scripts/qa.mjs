// QA pass: screenshots + layout checks at 320/390/768/1440 in light and dark.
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

for (const scheme of ['light', 'dark']) {
  for (const w of [320, 390, 768, 1440]) {
    const page = await browser.newPage();
    await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: scheme }]);
    await page.setViewport({ width: w, height: 900 });
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    await page.goto(`${BASE}/?q=Bluepeek%20Infar`, { waitUntil: 'networkidle0' });
    await page.waitForFunction(() => document.querySelectorAll('#list li').length > 0);

    const m = await page.evaluate(() => ({
      scrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth,
      count: document.getElementById('count').textContent,
      bg: getComputedStyle(document.body).backgroundColor,
    }));
    check(m.scrollW <= m.innerW, `${scheme} ${w}px no horizontal scroll (${m.scrollW}<=${m.innerW})`);
    check(m.count === '3', `${scheme} ${w}px query returns 3`);
    check(errors.length === 0, `${scheme} ${w}px no page errors${errors.length ? ': ' + errors[0] : ''}`);
    await page.screenshot({ path: `${OUT}${scheme}-${w}.png`, fullPage: true });
    await page.close();
  }
}

// keyboard + URL state
{
  const page = await browser.newPage();
  await page.setViewport({ width: 768, height: 900 });
  await page.goto(BASE, { waitUntil: 'networkidle0' });
  await page.waitForFunction(() => document.querySelectorAll('#list li').length > 1);
  await page.keyboard.press('/');
  check(await page.evaluate(() => document.activeElement.id === 'q'), '"/" focuses search');
  await page.keyboard.type('Everline Foods');
  await page.waitForFunction(() => document.getElementById('count').textContent === '1');
  check(page.url().includes('q=Everline'), 'URL keeps q');
  await page.keyboard.press('Escape');
  check(await page.evaluate(() => document.getElementById('q').value === ''), 'Esc clears query');
  // status filter via keyboard
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter'); // may land anywhere; use click-free check below
  await page.close();
}

// filter-hidden count message
{
  const page = await browser.newPage();
  await page.setViewport({ width: 768, height: 900 });
  await page.goto(`${BASE}/?q=Bluepeak%20Infra&status=Strike%20Off`, { waitUntil: 'networkidle0' });
  await page.waitForFunction(() => document.querySelector('#list .empty') || document.querySelectorAll('#list li').length);
  const txt = await page.evaluate(() => document.getElementById('list').textContent);
  check(/found outside these filters/.test(txt), 'filter-hidden count shown');
  await page.close();
}

await browser.close();
console.log(failures ? `\n${failures} FAILURES` : '\nALL PASS');
process.exit(failures ? 1 : 0);
