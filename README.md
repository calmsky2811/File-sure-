# FileSure — company search

**Live:** https://calmsky2811.github.io/File-sure-/

A tiny static web app that helps CAs, lawyers and business owners find a
company when they *don't* know its exact registered name. Misspell a word,
drop the "Private Limited", search by an old name or a company number — it
still finds the right rows, and when several companies share a name, it lines
them up so you can tell the twins apart.

No backend. No login. No build step. Just HTML, CSS and JavaScript modules.

## Try it locally

```sh
npm start     # serves the site on http://localhost:8901
```

That's it — any static host (GitHub Pages, Netlify, Vercel, or `python -m
http.server`) can serve this folder as-is.

## What's inside

```
index.html          the page
styles.css          all styling (colours come from a small token set, light + dark)
app.js              rendering, filters, keyboard shortcuts, URL state
search.js           the search engine — pure logic, no DOM, easy to test
data/companies.csv  the 600-company dataset, fetched at runtime
vendor/             Papa Parse (pinned), used to read the CSV
test/               automated tests + search-engine benchmark
scripts/            local server and the QA/screenshot script
qa/                 generated screenshots (git-ignored)
```

## How the search thinks

`search.js` is deliberately simple enough to explain in one breath:

1. **Looks like a company number?** Queries such as `U63241UP2023PTC100000`
   are matched against `company_number` directly — exact match wins,
   substring next, and even one wrong digit still surfaces the right company.
2. **Otherwise it reads words.** Legal filler (`private`, `pvt`, `limited`,
   `ltd`, `llp`, `opc`) is stripped, then every query word is compared to
   every name word. Exact = full marks, prefix = nearly full, and a
   Damerau-Levenshtein distance (so a swapped pair of letters counts as one
   typo) earns partial marks. A glued-together query like `bluepeakinfra`
   still works via a joined-string fallback.
3. **Former names count, slightly less.** Searching `Everline Foods` finds
   *Quillon Agro India* through its old name, marked as such.
4. **Ties break sensibly:** higher score first, then Active companies, then
   alphabetical — so same-name results stack neatly for comparison.

State and status filters run afterwards; the status buttons always show live
counts, so you can see what a filter would hide before clicking it.

## Did we pick the right engine?

We benchmarked our `search.js` against Fuse.js and uFuzzy on 200 random
one-typo queries generated from real names (fixed seed, reproducible via
`npm run bench`):

| engine           | licence    | avg per query | top-5 recall |
|------------------|------------|---------------|--------------|
| search.js (ours) | this repo  | ~10 ms        | 200/200      |
| Fuse.js 7.5.0    | Apache-2.0 | ~15 ms        | 200/200      |
| uFuzzy 1.0.19    | MIT        | ~2.5 ms       | 177/200      |

Verdict: **keep ours.** It matches Fuse on recall while being faster and
dependency-free; uFuzzy is quickest but misses about 1 in 9 typo queries —
too risky when users can't retype a name they don't know.

## Tests

```sh
npm test    # node --test — 8 tests, all the spec cases plus edge cases
npm run qa  # screenshots + layout checks at 320/390/768/1440, light & dark
```

Covered: the three Bluepeak Infra twins, former-name search, company-number
search with one wrong digit, "Chandka Textiles", and hostile inputs like
`<img onerror=alert(1)>`, emoji and 500-character queries — nothing crashes,
nothing gets injected. Lighthouse accessibility scores **100**.

Nice extras along the way: a day/night theme toggle (follows the system on
first visit, remembers your choice, animates with a circle reveal), `/`
jumps to the search box, `Esc` clears, one shared tooltip serves hover,
keyboard focus and tap, and the URL remembers `?q=`, `?state=` and `?status=`
so a filtered view can be shared or reloaded.

## Honest limits

- Search runs in the browser over every row — fine at 600 companies, and it
  would still cope with tens of thousands. At *lakhs* of companies you'd want
  a server-side index; that's deliberately out of scope for a static site.
- It's a demo dataset of made-up companies, not MCA data.

## Credits & licences

- **Papa Parse 5.7.2** — MIT — CSV parsing (vendored in `vendor/`)
- **Fuse.js / uFuzzy** — Apache-2.0 / MIT — benchmark only, dev dependencies
- **Lucide icons** — ISC — inline SVG icons
- **DM Sans & Source Serif 4** — SIL OFL 1.1 — Google Fonts

Everything else is original code in this repo.
