# FileSure — company search

**Live:** https://calmsky2811.github.io/File-sure-/

A tiny static web app that helps CAs, lawyers and business owners find a
company when they *don't* know its exact registered name. Misspell a word,
drop the "Private Limited", search by an old name or a company number — it
still finds the right rows, and when several companies share a name, it lines
them up so you can tell the twins apart.

No backend. No login. No build step for visitors — HTML, CSS and plain
JavaScript only.

## Run it

```sh
npm start      # serves the site on http://localhost:8901
npm test       # node --test — search tests + 200-query typo recall
npm run build  # regenerate data.js from data/companies.csv
npm run qa     # screenshots + layout checks (needs the dev server running)
npm run bench  # search-engine benchmark (Fuse.js / uFuzzy comparison)
```

Any static host works — the site is fully self-contained.

## Structure

```
index.html          the page
styles.css          all styling (day/night colour tokens)
app.js              screen and events only — no search logic
search.js           pure search, no DOM (unit-tested)
data.js             GENERATED from data/companies.csv — do not edit
data/companies.csv  the 600-company dataset
scripts/build-data.js   regenerates data.js (handles quotes + BOM)
test/search.test.js     node --test suite
test/benchmark.mjs      engine comparison
scripts/serve.mjs       local static server
scripts/qa.mjs          puppeteer QA: screenshots, scroll, keyboard checks
qa/                 generated screenshots (git-ignored)
README.md  ai-chats/
```

## How search scores, in plain words

`search.js` does the thinking; `app.js` only draws. Company names are split
into words **once** when the page loads (cached), not on every keystroke.

1. **Company number first.** If the query looks like a CIN
   (`U63241UP2023PTC100000`) or an LLPIN (`AAB-1234`), it is compared to
   `company_number`: exact = top, substring = next, one edit on long numbers
   = still found. If nothing matches as a number, it falls through to names.
2. **Otherwise, word matching.** Legal boilerplate (`private`, `pvt`,
   `limited`, `ltd`, `llp`, `opc`) is stripped, `&` becomes "and", and every
   query word must find a partner in the name — exact = 1, prefix = 0.9,
   Damerau-Levenshtein within a length-scaled edit budget (1 edit for
   4–6-letter words, 2 for longer; a swapped pair of letters counts as one
   edit). If any word fails, a joined-string fallback catches glued input
   like `bluepeakinfra`.
3. **Former names count, slightly less** (×0.97), so the current name wins
   ties and old-name hits are marked.
4. **Sort:** score, then Active first, then name — same-name "twins" stack
   vertically for comparison.

### A traced example

`Chandka Textiles` → strip legal words → query words `[chandka, textiles]`.
Against *Chandika Textiles Private Limited*: `textiles` = exact (1.0);
`chandka` vs `chandika` = distance 1 (one missing letter), inside the budget
for a 7-letter word → ~0.70. Average ≈ 0.85 + small length bonus → top hit.
The next-best Chandika-named companies score lower because `textiles` doesn't
match their second word.

## Benchmark: did we pick the right engine?

200 seeded one-typo queries (fixed seed, reproducible via `npm run bench`),
timed after warm-up — average **and** worst case reported:

| engine           | licence    | avg ms | worst ms | top-10 recall |
|------------------|------------|--------|----------|---------------|
| search.js (ours) | this repo  | 3.2    | 6.7      | 200/200       |
| Fuse.js 7.5.0    | Apache-2.0 | 12.5   | 24.6     | 200/200       |
| uFuzzy 1.0.19    | MIT        | 2.8    | 5.9      | 177/200       |

**Verdict: keep ours.** Same recall as Fuse at ~4× the speed with zero
dependencies; uFuzzy is marginally faster but misses ~12% of typo queries —
too risky when users can't retype a name they don't know. Per the brief, no
switch was made without sign-off.

## Edge cases handled

- Empty box → full list, paginated. Only "private limited" → guidance text.
- 500-char paste, emoji, `<img onerror=…>` → truncated/escaped, covered by tests.
- No match → 3 closest company names as one-tap buttons.
- Matches hidden by filters → "N hidden by filters" + Clear filters.
- Invalid URL values (`?status=Foo&page=999`) → ignored or clamped.
- Very long names wrap at 320 px. `/` focuses search, `Esc` clears.
- `q`, `state`, `status`, `page` live in the URL — refresh, Back, Forward and
  shared links all restore the exact view (verified with puppeteer).
- Result changes are announced via `aria-live="polite"`; keyboard page
  changes keep focus on the current page button.
- Lighthouse accessibility: **100**. All token pairs ≥ 4.66:1 contrast.

## Limits

- Search runs in the browser over all rows — fine at 600 companies, and it
  would still cope with tens of thousands. At *lakhs* of companies this
  moves to a server-side index; deliberately out of scope for a static site.
- Demo dataset of made-up companies, not MCA data.

## Credits & licences

- **Fuse.js 7.5.0 / uFuzzy 1.0.19** — Apache-2.0 / MIT — benchmark only,
  dev dependencies, never shipped to visitors.
- **Lucide icons** — ISC — inline SVG icons.
- **DM Sans & Source Serif 4** — SIL OFL 1.1 — Google Fonts.
- Everything else is original code in this repo.

## AI tools used

Built with **Devin** (Cognition's AI software engineer) — code generation,
test/benchmark harnesses, QA automation and documentation, all reviewed and
verified by a human before pushing.
