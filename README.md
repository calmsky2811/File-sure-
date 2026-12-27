# FileSure company search

A static, single-page company search for FileSure. Users are CAs, lawyers and
business owners who rarely type a registered name exactly, so the search
tolerates misspellings, missing legal suffixes, former names and company
numbers — including telling apart companies that share the same name.

No backend, no login, no build step. Plain HTML, CSS and ES modules.

## Run it

```sh
npm start          # serves on http://localhost:8901 (node scripts/serve.mjs)
npm test           # node --test test/search.test.js
npm run bench      # search-engine benchmark -> console table for README
npm run qa         # puppeteer-core QA: screenshots + layout checks -> qa/
```

Any static host works (the site fetches `data/companies.csv` at runtime).

## How search scores (plain words)

`search.js` is pure — no DOM — so it can be tested alone.

1. **Company number first.** If the query looks like a CIN/LLPIN
   (`U63241UP2023PTC100000`), it is compared to `company_number`: exact = top,
   substring = next, one edit (incl. transposition) on long numbers = still found.
2. **Otherwise, word matching on `name` and `old_name`.** Legal boilerplate
   (`private`, `pvt`, `limited`, `ltd`, `llp`, `opc`) is stripped first, so
   "Chandika Textiles" finds "Chandika Textiles Private Limited". Each query
   word is scored against every name word: exact = 1, prefix = 0.9,
   Damerau-Levenshtein within a length-scaled edit budget = up to 0.85.
   A joined-string fallback catches glued input like `bluepeakinfra`.
   Former names score ×0.97 so the current name wins ties.
3. **Sort:** score, then Active first, then name — so the three
   "Bluepeak Infra …" twins line up vertically for comparison.

Filters (state, status) are applied after search; status buttons always show
the live count of matches *before* the status filter but *after* the state
filter, matching the approved demo behaviour.

## Benchmark: did we switch engines?

200 seeded one-typo queries (fixed seed 20261227) generated from real names,
top-5 recall against the expected company:

| engine            | licence    | avg ms/query | top-5 recall |
|-------------------|------------|--------------|--------------|
| search.js (ours)  | project    | 9.8          | 200/200      |
| Fuse.js 7.5.0     | Apache-2.0 | 15.1         | 200/200      |
| uFuzzy 1.0.19     | MIT        | 2.5          | 177/200      |

**Decision: keep `search.js`.** Fuse matches recall but is slower and would add
a dependency for zero gain; uFuzzy is fastest but misses 11.5% of typo queries —
unacceptable when users can't retype a name they don't know exactly. Re-run with
`npm run bench`.

## Edge cases handled

- Only legal words typed ("private limited") → guidance message, no results.
- No match because of filters → "N found outside these filters" + Clear filters.
- No match at all → 3 closest company names as one-tap buttons.
- Hostile input (`<img onerror=…>`, emoji, 500 chars, `"; DROP TABLE`) →
  escaped on render, queries truncated to 120 chars, covered by tests.
- Very long former names wrap on 320 px (`overflow-wrap:anywhere` on meta chips).

## Keyboard & URL

`/` focuses search · `Esc` clears the query (then filters) · visible
`:focus-visible` ring · URL keeps `?q=…&state=…&status=…` via
`history.replaceState`, so a filtered view can be shared or reloaded.

## Limits

- Search runs in the browser over all rows, so it is O(rows × words) per
  keystroke — fine at 600 companies, and even at tens of thousands. At lakhs of
  companies this would need a server-side index (e.g. a prebuilt Fuse/uFuzzy
  index or a search API); that is deliberately out of scope for a static site.
- `paid_up_capital_inr` is displayed compactly (₹34L, ₹4.78Cr).
- Dates render in `en-IN`.

## Licences

| piece                | licence | source |
|----------------------|---------|--------|
| search.js, app.js, styles.css, index.html | project code | this repo |
| Papa Parse 5.7.2 (vendored `vendor/papaparse.min.js`) | MIT | mholt/PapaParse |
| Fuse.js 7.5.0, uFuzzy 1.0.19 (dev-only, benchmark) | Apache-2.0 / MIT | krisk/Fuse, leeoniya/uFuzzy |
| Lucide icons (inline SVG paths) | ISC | lucide-icons/lucide |
| DM Sans, Source Serif 4 (Google Fonts) | SIL OFL 1.1 | Google Fonts |
| Dev tooling: puppeteer-core, lighthouse | Apache-2.0 | — |

## Structure

```
index.html      page skeleton
styles.css      all styles (design tokens from the approved demo)
app.js          DOM, rendering, filters, keyboard, URL state
search.js       pure search logic (unit-tested)
vendor/         pinned Papa Parse UMD + ESM loader
data/companies.csv   the 600-company dataset
test/           node --test suite + benchmark.mjs
scripts/        serve.mjs (static server), qa.mjs (puppeteer QA)
qa/             QA screenshots + lighthouse.json (regenerate with npm run qa)
ai-chats/       exported Devin session notes
```
