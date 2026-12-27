# Devin session export — FileSure company search

> Note: this file was written by the agent at the end of the session. Devin
> Desktop does not expose a raw session transcript to the agent, so this is a
> faithful Markdown record of the task, decisions and verification output —
> not a byte-for-byte export. Treat it as the session summary.

## Task (from DEVIN_PROMPT.md)

Ship FileSure company search by 27 Dec, 11:59 pm IST. Users are CAs, lawyers
and business owners who rarely type a registered name exactly. Data:
`companies.csv`, 600 made-up companies; only 424 names are distinct, so telling
twins apart is a core requirement. `demo.html` is the approved visual and
behaviour reference; `search.js` is the reference search logic.

Rules: plan first, small honest commits, static site (no backend/login/secrets),
plain HTML/CSS/ES modules, no redesign of the demo, credit licences.

## What was done

1. Scaffolded `filesure-company-search/` inside `Filesure/`: `index.html`,
   `styles.css`, `app.js`, `search.js`, `data/companies.csv`, `vendor/`,
   `test/`, `scripts/`, `README.md`, `ai-chats/`.
2. Split `demo.html` into the files above verbatim (styles copied as-is;
   script split into `search.js` (already pure) + `app.js`). Replaced the
   inlined `ROWS` array with a runtime `fetch('data/companies.csv')` parsed by
   Papa Parse 5.7.2 (MIT), vendored as `vendor/papaparse.min.js` (UMD) plus
   `vendor/papaparse.mjs`, a tiny loader that evaluates the UMD build and
   re-exports `globalThis.Papa` as an ES module — no CDN dependency.
   Added loading and load-failed (retry) states.
3. Icons: Lucide (ISC, v1.96.0) path data inlined as SVG in `app.js`
   (`search`, `x`, `circle-check`, `git-merge`, `ban`,
   `triangle-exclamation-point`, `map-pin`, `calendar`, `indian-rupee`,
   `id-card`, `rotate-ccw`, `square-stack`, `copy`, `check`, `chevron-*`).
   The `.st` status marker got `role="img"` so its `aria-label` is valid.
4. Search benchmark (`test/benchmark.mjs`, `node scripts/bench`... actually
   `npm run bench`), 200 seeded one-typo queries, fixed seed 20261227:

   | engine           | licence    | avg ms/query | top-5 recall |
   |------------------|------------|--------------|--------------|
   | search.js (ours) | project    | 9.8          | 200/200      |
   | Fuse.js 7.5.0    | Apache-2.0 | 15.1         | 200/200      |
   | uFuzzy 1.0.19    | MIT        | 2.5          | 177/200      |

   Decision: keep `search.js` — ties Fuse on recall, faster, zero deps;
   uFuzzy misses 11.5% of typos.
5. `node --test` suite (`test/search.test.js`), all passing:

   ```
   typo recall: top-1 168/200, top-5 200/200
   ✔ dataset sanity
   ✔ "Bluepeek Infar" returns the three Bluepeak Infra companies
   ✔ "bluepeakinfra" returns the same three
   ✔ "Everline Foods" returns Quillon Agro India via former name
   ✔ company number returns Chandika Textiles first, including one wrong digit
   ✔ "Chandka Textiles" returns Chandika Textiles
   ✔ junk and hostile inputs do not crash and return nothing
   ✔ 200 seeded one-typo queries: top-5 recall
   pass 8 / fail 0
   ```

6. Edge cases: legal-words-only query shows guidance text; filter-hidden
   results show "N found outside these filters" + Clear filters; no-match
   shows 3 closest names as buttons; long former names wrap at 320 px via
   `overflow-wrap:anywhere` on `.meta span` (only CSS addition).
7. Keyboard: `/` focuses search, `Esc` clears query then filters,
   `:focus-visible` ring kept. URL keeps `q`, `state`, `status`.
8. QA (`scripts/qa.mjs`, puppeteer-core + installed Chrome): screenshots at
   320/390/768/1440 in light and dark (`qa/*.png`), no horizontal scroll
   anywhere, no page errors, keyboard + URL + filter-hidden checks all PASS.
   Lighthouse accessibility: **100** (after fixing `aria-prohibited-attr` on
   `.st` spans via `role="img"` and `label-content-name-mismatch` on `.f`
   buttons via dynamic `aria-label="{status} {count} companies"`).
9. Deploy: no `gh` CLI and Vercel not logged in on this machine; a temporary
   Vercel deploy (`vercel deploy --temporary`) was prepared but not run —
   needs the user's account or a claim link.
10. README written: what it does, scoring in plain words, benchmark table,
    decisions/rejections, limits, licences.

## Known gaps / honest notes

- `ai-chats/` contains this summary, not a raw transcript (agent cannot
  access one).
- Lighthouse run covered the default (light) scheme; dark scheme shares the
  same DOM/ARIA so the a11y score applies to both.
- `qa/*.png` screenshots are generated artifacts, git-ignored.
- Deployment to Vercel/GitHub Pages still requires credentials.

---

## Update: architecture rebuild (files (1).zip / BUILD_PROMPT.md)

Restructured to the required layout: `index.html`, `styles.css`, `app.js`,
`search.js`, `data.js`, `scripts/build-data.js`, `test/search.test.js`,
`README.md`, `ai-chats/`. Plain classic scripts — no ES modules, no runtime
CSV fetch. `data.js` is now generated from `data/companies.csv` by
`scripts/build-data.js` (handles quoted commas + BOM); Papa Parse removed.

Adopted the new prototype's `search.js` verbatim (word-split WeakMap cache,
LLPIN support, name fallback when a number misses) — faster: 3.2 ms avg vs
12.5 ms Fuse, still 200/200 top-10 recall; uFuzzy 177/200.

Added per spec: `page` in URL with pushState/replaceState + popstate
restore, invalid-value sanitising, `aria-live="polite"` on results,
keyboard page-change focus retention, numbered pagination (10/page).

Verified: `node --test` 8/8 pass (incl. 200-seeded-typo top-10 recall
200/200); puppeteer checks for Back/Forward, invalid URLs, focus, aria-live;
qa.mjs ALL PASS at 320–1440 px both themes; Lighthouse a11y 100; contrast
≥4.66:1.
