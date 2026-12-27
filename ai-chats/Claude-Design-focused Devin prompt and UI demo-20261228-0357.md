# Design-focused Devin prompt and UI demo

**User:** Akash (akashkumar52468@gmail.com)  
**Created:** 12/27/2026 6:45:48  
**Updated:** 12/27/2026 21:54:16  
**Exported:** 12/28/2026 3:57:26  
**Link:** [Original chat](<https://claude.ai/chat/1da0cda7-135d-3a1c-b72d-4fbc13fda342>)  

## Akash:

> 12/27/2026 6:45:48

> File: [companies.csv](https://claude.ai/api/organizations/7e35c6c1-c3e7-4a56-9304-898ed072e6db/files/15903bdb-35c3-4e9f-89a7-e2e0446b0d23/contents)

```text
Company search
Thank you for applying to FileSure. This is your take-home project: one task, about 3 hours.

FileSure (filesure.in) holds the official records of every Indian company and LLP: master data, directors, financials, filings and the original MCA documents. A small team builds it with the best AI tools available.

Use AI. We expect it. Claude, ChatGPT, Cursor, Copilot, anything you like. We are not testing whether you can work without AI. We are testing how well you work with it: how you prompt it, how you check it, and what you make with it.

There is one task. It takes about 3 hours. Send everything from the [Send your work](https://careers.filesure.in/project/send) tab by Sunday, 27 December at 11:59 pm India time.

The task: build a company search
People rarely type a company’s name the way it’s registered. Build a search page over our list of 600 made-up companies that finds the right one anyway. It should:

Find companies by name, old name or company number, even with a spelling mistake
Show enough to tell two similar companies apart
Filter by state and status
Make it clear when nothing matches, and what to try next
[Download the company list (CSV)](https://careers.filesure.in/public/data/companies.csv)

Then put the page online on any free host (GitHub Pages, Vercel, Netlify, …).

How we assess the project. AI steering 35 points, system architecture 20, functionality 20, presentation 15 and design 10. We use automated checks and AI to assess submissions and rank qualified projects for interview slots. Design it as if it were going live on filesure.in tomorrow, for CAs, lawyers and business owners. We will judge:

How clear and pleasant it is to use, the first time, with no instructions
Layout, typography, spacing and colour
How it looks and works on a phone as well as on a laptop
What it shows when the input is empty, wrong, or very long
What to send
Live link to the page. It must open for anyone, without signing in.
Code repository. A public GitHub link, with all your code pushed.
Your full AI chats. Every conversation you had with AI for this task, unedited. We read them to see how you prompt. For Claude.ai or ChatGPT, share links to the chats, and also save each chat as a Markdown file (.md) in a folder named ai-chats in your repository. Use a chat-export browser extension: it saves the whole chat as Markdown in one click. We need Markdown, not PDF or screenshots. Open the file and check it shows your own messages in full. Don’t ask the AI to write out the chat for you: that is a rewrite, not the chat. We can’t always open share links, and a chat we can’t read counts as not sent. For Claude Code, Cursor or another editor, export the chat history into that same folder.
A video where you show us your project, as you would in a live interview. About 5 minutes, 10 at most. How to make it is just below.
Without the AI chats and the video, the project is not reviewed.

The video: show us your project, as you would in a live interview
Imagine we are sitting across from you and we say, “Show us what you built.” Share your screen, turn your camera on, and talk us through it. About 5 minutes is enough, 10 at most.

We’d like to hear the story of your project:

What you built. Open the page and use it, the way a customer would.
How the parts connect. Trace one example from input to result. What could go wrong and how would you check it? You can use AI throughout. You don’t need to write or explain individual lines of code.
The decisions you made. What did you choose, and why? What did you decide against?
How you steered the AI. What did you ask for, and where did you have to change its direction?
What the AI got wrong. Show us a real example.
How you fixed it. How did you notice, and what did you do?
Talk to us, don’t read to us. In an interview you wouldn’t read your answers from a page, so please don’t do it here, and don’t ask AI to write a script. A few points on paper are fine. So are pauses, small mistakes and simple English. You built this, so nobody can explain it better than you.

If you read from a script, we can’t take your project forward, because we can’t tell what you understand.

The next round: live, with your AI tools
If we shortlist you, we meet for 30 minutes on a video call. You share your screen, and we ask you to change something in your own page, live, using whatever AI tools you like, while you talk us through it.

What we look at
Does it work? We’ll search for misspelt names, old names and near-twins.
Is it well designed? Would a first-time visitor understand it and enjoy it?
How do you prompt? Clear asks, good context, steering the AI when it goes wrong, not just accepting its first answer.
Do you understand what you built? Can you explain it simply?
```

Hey claude // use memory for my design taste // 

1. write a very detailed prompt with steps for devin to execute this task 
2. make sure to fetch open source free repos if available for certain tasks which are actually done very good , simply fork it like we always do
3. create a demo html of the ui for me to review (Most important*)
4. create all assets ,and necessary code snippets and refrences for devin 
5. *- the ui should not have any glow  ,it should have asthetic colors , no text repetition , mostly symbolic with tool tip and make sure of proper geometric allignment with the eye and try to use same ratio of distances everywhere to make it coherence

## Assistant:

> 12/27/2026 6:47:11 · claude-sonnet-5-6

> Building the demo page and preparing the Devin prompt.
>
> - Building the demo page and preparing the Devin prompt.
> - **Done**

I'll look at the company list and your past design choices first, then build the demo on the real data. **The deadline is tonight, 27 Dec, 11:59 pm IST**, so I'm keeping this tight.

> Deciding what to send on the next steps.
>
> - Read design guidance
> - Profile the company CSV
> - Checking name variations across the company records.
> - Reading memory
> - Choosing fuzzy matching and symbol filters for company search.
> - Updating memory
> - Build demo and test search
> - Moving on to the Devin prompt.
> - Write the Devin prompt
> - Presenting file(s)...
> - Deciding what to send on the next steps.
> - **Done**

Open `demo.html` to review the UI. It runs on all 600 companies, with a muted palette, no glow, 8/16/32/64 spacing, and symbols with tooltips. For Devin, attach all four files and paste `DEVIN_PROMPT.md` as the task.

I tested the search logic: a misspelling, missing spaces, a former name and a company number all found the right company. I haven't viewed the page in a browser, so check the layout and tap tooltips on your phone.

Before you submit:

- **Export this chat too.** FileSure asks for every AI conversation about the task, unedited, as Markdown in `ai-chats/`.
- **Steer it yourself.** Change what you don't like in the demo, and note one real mistake from me or Devin and how you fixed it. The video asks for that, and you should tell it in your own words.
- **Use libraries, don't fork an app.** The prompt has Devin compare Fuse.js and uFuzzy with the custom search, so you can explain why you kept or replaced it.
- **Watch the clock.** If time runs short, deploy right after splitting the files, then improve. Leave room for the 5-minute video and the upload before 11:59 pm.

> File: [/mnt/user-data/outputs/demo.html](https://claude.ai/api/organizations/7e35c6c1-c3e7-4a56-9304-898ed072e6db/conversations/1da0cda7-135d-3a1c-b72d-4fbc13fda342/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fdemo.html)

> File: [/mnt/user-data/outputs/DEVIN_PROMPT.md](https://claude.ai/api/organizations/7e35c6c1-c3e7-4a56-9304-898ed072e6db/conversations/1da0cda7-135d-3a1c-b72d-4fbc13fda342/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2FDEVIN_PROMPT.md)

> File: [/mnt/user-data/outputs/search.js](https://claude.ai/api/organizations/7e35c6c1-c3e7-4a56-9304-898ed072e6db/conversations/1da0cda7-135d-3a1c-b72d-4fbc13fda342/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fsearch.js)

> File: [/mnt/user-data/outputs/companies.csv](https://claude.ai/api/organizations/7e35c6c1-c3e7-4a56-9304-898ed072e6db/conversations/1da0cda7-135d-3a1c-b72d-4fbc13fda342/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fcompanies.csv)

## Akash:

> 12/27/2026 6:49:24

i feel the ui can be improved

## Assistant:

> 12/27/2026 6:49:54 · claude-sonnet-5-6

> Planning the page's layout refinements.
>
> - Planning the page's layout refinements.
> - **Done**

The weakest parts are details that don't line up between rows, so twins are hard to compare, and status icons that say too little. I'll fix those and the first screen.

> Checking the tooltip's length on small screens.
>
> - Improve demo layout and states
> - Checking the tooltip's length on small screens.
> - Shorten a tooltip
> - Presenting file(s)...
> - **Done**

I've updated `demo.html` and the matching layout notes in `DEVIN_PROMPT.md`:

- **Twins are easier to compare.** State, date, capital and number now sit in fixed columns on wider screens, and a count beside the name shows how many companies share it.
- **Status reads faster.** Each result has a tinted status circle, and each filter shows a live count.
- **The first screen explains itself.** Three example searches show that a misspelling, a former name or a company number all work.
- **Dead ends offer a way out.** When nothing matches, you get the closest company names to tap.
- **Type and space are calmer.** The heading is left-aligned, company names are in a serif, and rows have more room.

I haven't checked it visually, so open it on your laptop and phone. If something still feels off, send a screenshot and name the part (header, filters or result rows). With the deadline tonight, I'd lock the design after one more pass and get it deployed.

> File: [/mnt/user-data/outputs/demo.html](https://claude.ai/api/organizations/7e35c6c1-c3e7-4a56-9304-898ed072e6db/conversations/1da0cda7-135d-3a1c-b72d-4fbc13fda342/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fdemo.html)

> File: [/mnt/user-data/outputs/DEVIN_PROMPT.md](https://claude.ai/api/organizations/7e35c6c1-c3e7-4a56-9304-898ed072e6db/conversations/1da0cda7-135d-3a1c-b72d-4fbc13fda342/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2FDEVIN_PROMPT.md)

## Akash:

> 12/27/2026 6:51:15

lets first build a basic prototype then we will make advancement over it  

imp - in memory make a new section about this project and keep writing whatever we have done until now

## Assistant:

> 12/27/2026 6:51:48 · claude-sonnet-5-6

> Writing the memory entry for the project.
>
> - Writing the memory entry for the project.
> - **Done**

I'll save the project notes first, then build a stripped-down version that you can deploy as it is and grow from.

> Ran command, presented file, used tool
>
> - Updating memory
> - Build and check basic prototype
> - Presenting file(s)...
> - **Done**

The basic prototype is ready, and I've started the project notes in memory. Open `prototype.html` to try it. `filesure-prototype.zip` holds the same thing as separate files for your repo.

It does search (name, former name or number, with typos), state and status filters, result rows, a no-match message and "Show more". I checked the search and the script syntax, but not the layout in a browser.

**Get it live now**, since the deadline is tonight: unzip, push the files to a public GitHub repo, and import it into Vercel or turn on GitHub Pages. You then have something you can submit.

Then we add these one at a time:

1. Make twins easy to compare, with aligned columns and a same-name count.
2. Add example searches and closest-name suggestions.
3. Polish for phones: proper icons and tap tooltips.
4. Add the copy button, shareable search links, tests and a fuller README.

Try the prototype, then tell me whether to start with 1 or with whatever bothers you most.

> File: [/mnt/user-data/outputs/prototype.html](https://claude.ai/api/organizations/7e35c6c1-c3e7-4a56-9304-898ed072e6db/conversations/1da0cda7-135d-3a1c-b72d-4fbc13fda342/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fprototype.html)

> File: [/mnt/user-data/outputs/filesure-prototype.zip](https://claude.ai/api/organizations/7e35c6c1-c3e7-4a56-9304-898ed072e6db/conversations/1da0cda7-135d-3a1c-b72d-4fbc13fda342/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Ffilesure-prototype.zip)

## Akash:

> 12/27/2026 21:43:26

lets redesign the html // use warm colors , let say cupric re and day and night themes with a circle reveal , less cluttered text , proper tool tip and a prompt to do that //

## Assistant:

> 12/27/2026 21:44:20 · claude-sonnet-5-6

> Designing tooltips and theme toggle animation.
>
> - Designing tooltips and theme toggle animation.
> - **Done**

I'll redesign it in cupric red with day and night themes that switch in a circle reveal, then write the matching build prompt.

> Checking the search script's dependencies and globals.
>
> - Adding to memory
> - Build the cupric redesign and prompt
> - Checking the search script's dependencies and globals.
> - Presenting file(s)...
> - **Done**

I've redesigned `prototype.html` in warm ivory by day and deep brown-black by night, with cupric red as the accent.

- **Theme switch:** the new theme spreads in a circle from the sun or moon button. Browsers without this effect, or with reduced motion on, switch instantly.
- **Less clutter:** status filters and actions are icons, their counts sit in tooltips, and details line up without labels.
- **Tooltips:** they work on hover, keyboard focus and tap, and stay inside the screen.

The script passes a syntax check, but I haven't seen it run in a browser. Try the theme button, a tooltip near the screen edge, and the layout on your phone.

To have Devin apply it, send `REDESIGN_PROMPT.md` with `prototype.html`. If you're deploying it yourself, `filesure-prototype.zip` already has the new design. With the deadline tonight, I'd put this version live first and refine afterwards.

> File: [/mnt/user-data/outputs/prototype.html](https://claude.ai/api/organizations/7e35c6c1-c3e7-4a56-9304-898ed072e6db/conversations/1da0cda7-135d-3a1c-b72d-4fbc13fda342/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fprototype.html)

> File: [/mnt/user-data/outputs/REDESIGN_PROMPT.md](https://claude.ai/api/organizations/7e35c6c1-c3e7-4a56-9304-898ed072e6db/conversations/1da0cda7-135d-3a1c-b72d-4fbc13fda342/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2FREDESIGN_PROMPT.md)

> File: [/mnt/user-data/outputs/filesure-prototype.zip](https://claude.ai/api/organizations/7e35c6c1-c3e7-4a56-9304-898ed072e6db/conversations/1da0cda7-135d-3a1c-b72d-4fbc13fda342/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Ffilesure-prototype.zip)

## Akash:

> 12/27/2026 21:46:59

[![1798388118575\_image.png](https://claude.ai/api/7e35c6c1-c3e7-4a56-9304-898ed072e6db/files/7b1776e1-d54f-4a9a-8f09-c758aeb8d9c1/preview)](https://claude.ai/api/organizations/7e35c6c1-c3e7-4a56-9304-898ed072e6db/files/7b1776e1-d54f-4a9a-8f09-c758aeb8d9c1/contents)

1. image 1 , when i click to type it shows a concentric rectangle ,remove that
2. dark orange theme would be better i guess , think of eye friendly colors
3.  make sure there is pagination , like not more than 10 results on each page 
4. the presentation can be made more clean for the user

## Assistant:

> 12/27/2026 21:47:28 · claude-sonnet-5-6

> Choosing warm dark and light colours for the theme.
>
> - Choosing warm dark and light colours for the theme.
> - **Done**

I'll remove the inner rectangle, switch to a softer dark-orange palette, add pages of 10 and tidy the result rows.

> Ran command, presented file, used tool
>
> - Adding to memory
> - Apply theme, pagination and layout fixes
> - Presenting file(s)...
> - **Done**

All four changes are in `prototype.html`, the zip and `REDESIGN_PROMPT.md`:

1. **Inner rectangle:** removed. Only the outer search box lights up when you type.
2. **Colors:** dark orange on warm charcoal at night, with soft off-white text. Day mode is warm ivory with burnt orange.
3. **Pagination:** 10 results per page, with numbered pages and previous and next arrows.
4. **Cleaner results:** lighter rows without the big status circles, the company number in its own column on wider screens, and the status filters joined into one control. The count now reads like "1–10 of 600".

The script passes a syntax check, but I haven't viewed it in a browser. Click into the search box, try both themes and check the page numbers on your phone.

If it looks right, deploy this version now and record your video on it. The focus rectangle you spotted is a good real example of an AI mistake to show: you noticed it on screen, and the fix was to drop the input's own outline while keeping the box highlight.

> File: [/mnt/user-data/outputs/prototype.html](https://claude.ai/api/organizations/7e35c6c1-c3e7-4a56-9304-898ed072e6db/conversations/1da0cda7-135d-3a1c-b72d-4fbc13fda342/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fprototype.html)

> File: [/mnt/user-data/outputs/filesure-prototype.zip](https://claude.ai/api/organizations/7e35c6c1-c3e7-4a56-9304-898ed072e6db/conversations/1da0cda7-135d-3a1c-b72d-4fbc13fda342/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Ffilesure-prototype.zip)

> File: [/mnt/user-data/outputs/REDESIGN_PROMPT.md](https://claude.ai/api/organizations/7e35c6c1-c3e7-4a56-9304-898ed072e6db/conversations/1da0cda7-135d-3a1c-b72d-4fbc13fda342/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2FREDESIGN_PROMPT.md)

## Akash:

> 12/27/2026 21:49:31

UI is good  , now tell me the architecture flow of working so that i can improve it further

## Assistant:

> 12/27/2026 21:50:04 · claude-sonnet-5-6

> Picking a way to draw the architecture flow.
>
> - Picking a way to draw the architecture flow.
> - **Done**

I'll check the current code first, so the flow I describe matches what actually runs.

> Laying out the search and filter boxes.
>
> - Check number detection and search speed
> - Ranking the suggested improvements by impact.
> - Adding to memory
> - Laying out the search and filter boxes.
> - **Done**

Here's the flow as a drawing.

> [Interactive Widget: filesure_search_flow]

The gray steps live in `app.js` and the coral ones in `search.js`. The theme button and tooltips also sit in `app.js`, outside this search path.

**Trace one example: "Bluepeek Infar"**

1. `draw()` sends the text to `search()`.
2. It has no digits, so it goes to word matching.
3. `bluepeek` is one wrong letter from `bluepeak`, and `infar` is two swapped letters from `infra`. Each counts as one edit.
4. The three Bluepeak Infra companies score highest, with the shortest name first.
5. Filters apply, then the page draws up to 10 rows.

**What to improve, in this order**

1. **Speed:** company names are re-split into words on every keystroke. One search took about 78 ms in my test here. Split them once at load, then measure again.
2. **LLP numbers:** a real one like `AAB-1234` wouldn't be treated as a number. This list has none, but filesure.in covers LLPs.
3. **Shareable searches:** the first demo kept the search in the URL, but the current version dropped it. Put it back.
4. **Tests:** add a `test/` folder with the misspelling, former-name and number cases.
5. **Scale:** searching in the browser suits 600 rows. For lakhs of companies, you'd move it to a server with a search index, which is a good answer for the video.

With tonight's deadline, I'd do 3 and 4 first, then 1 if there's time. Before recording, open `search.js` and follow the "Bluepeek Infar" example yourself, so you can explain it in your own words.

## Akash:

> 12/27/2026 21:52:28

This is what helium says about this architecture //
Here’s the complete version with all the details, ready to paste straight into Claude:

Proposed Architecture Upgrade (4 Clean Layers)

1. Load-Time Index (`index.js` — runs once on page load)
   * Instead of re-tokenizing all 600 company names on every keystroke (which caused ~78 ms per search), clean and split them once when `data.js` loads.
   * Pre-normalize current name and former name (lowercase, strip punctuation like `.` and `&`, collapse extra spaces) and pre-split into word tokens.
   * Pre-strip hyphens and spaces from company numbers so both CINs and LLPINs (e.g., `AAB-1234`) match effortlessly.
   * Pre-compute total counts for each State and Status so filter dropdowns/chips update instantly.
2. Query Pipeline (`search.js` — pure function, zero DOM)
   * Signature: `search(query, filters, index)` → returns `{ results, didYouMean, timingMs }`.
   * Sanitize & Guard: Trim extra whitespace, handle empty input immediately, and cap excessively long inputs (e.g., 100 chars) so edit-distance math can’t freeze the browser if someone pastes a paragraph.
   * Intent Router: Check if the query looks like an ID/number (contains digits or matches CIN/LLPIN patterns) → route to ID matching; otherwise → route to text matching.
   * Two-Pass Matching:
      * Pass 1 (Fast): Exact match and prefix match on normalized name, former name, and ID.
      * Pass 2 (Fuzzy fallback): Bounded Damerau-Levenshtein (edit distance ≤ 1 for short words, ≤ 2 for longer words) only on tokens not already matched.
   * Deterministic Ranking: Score by match tier (exact ID > exact name > prefix > former name > fuzzy), then tie-break by Active status first, then shortest name.
3. URL-Driven State (`state.js`)
   * Sync `q`, `state`, `status`, and `page` with `window.location.search` (`URLSearchParams`).
   * Refreshing keeps the exact results, browser Back/Forward buttons work, and any search can be copy-pasted and shared.
4. Thin UI Renderer (`app.js`)
   * Debounce typing slightly (~80–120 ms), update URL state, call `search()`, and render only the 10 visible rows for the current page.
   * Handle empty, wrong/no-match (with closest-name suggestions), and very long input cleanly without breaking layout.

Verification & Scale Notes

* Self-checks (`test/`): Add 10–15 simple assertions covering: typo, swapped letters, former name, CIN, LLPIN, empty string, 500-char string, and no-match.
* Scale boundary: Pre-indexed client-side search is ideal for 600 rows (~1–2 ms per query, zero server cost, works offline). At 20+ lakh MCA records, only `search.js` would be swapped for a backend search service (e.g., Postgres `pg_trgm` or Meilisearch/Typesense) while keeping the UI and URL state unchanged.

Priority Given Tonight’s 11:59 PM IST Deadline

1. Pre-index once at load + cap long queries (biggest speed and safety win).
2. Restore `URLSearchParams` sync (shareable links).
3. Add LLPIN-safe ID cleaning.
4. Add a small `test/` script with the core cases.

## Assistant:

> 12/27/2026 21:53:15 · claude-sonnet-5-6

> Checking the search fallback and URL state changes.
>
> - Checking the search fallback and URL state changes.
> - **Done**

Helium's plan is mostly sound, but a few claims need checking. I'll apply the parts that hold up and measure the speed before and after.

> Checking the URL state initialization.
>
> - Adding to memory
> - Apply upgrades, test and benchmark
> - Checking the URL state initialization.
> - **Done**

I applied the useful parts, and measuring them showed that my earlier speed figure was misleading. The 78 ms was a single cold first run. After warm-up, the old search averaged about 5 ms and the new one about 1.6 ms, measured here rather than on a phone. It returned the same results in the same order for all 8 queries I compared.

**Taken from Helium's plan**

- Company names are now split into words once, and repeated word comparisons are reused.
- Searches, filters and page numbers are kept in the URL, with Back and Forward support.
- LLP numbers like `AAB-1234` are now recognised.
- Typing has an 80 ms delay before searching.
- There's a new `test/` folder, and all 6 tests pass.

**Changed or left out**

- **Sending anything with digits to number search:** a name like "360 Ventures" could be missed. If no number matches, it now searches names too.
- **Already there:** the input length limit and closest-name suggestions.
- **Extra files, a new function signature and two-pass matching:** more to explain tonight for little gain.
- **"Works offline":** it doesn't, since nothing caches the page for offline use.

Open `prototype.html` or deploy the zip, then search, change page, press Back and refresh. I haven't tested those in a browser.

Include your Helium chat in `ai-chats/` too, since FileSure asks for every AI conversation. The 78 ms correction is also a good "what the AI got wrong" story: a single timing looked like a problem until it was measured properly.

## Akash:

> 12/27/2026 21:53:46

give me detailed prompt for new build

## Assistant:

> 12/27/2026 21:54:16 · claude-sonnet-5-6

> Weighing whether to build from scratch or on the prototype.
>
> - Weighing whether to build from scratch or on the prototype.
> - **Done**

I'll write a full build prompt for Devin that starts from the current prototype and gets it online before changing anything.

> Created file, presented file, used tool
>
> - Adding to memory
> - Write the detailed build prompt for Devin
> - Presenting file(s)...
> - **Done**

Paste `BUILD_PROMPT.md` into Devin and attach `filesure-prototype.zip` and `companies.csv`. It asks Devin to improve the working prototype, not start over, because a fresh rebuild tonight is a risk.

- **Put it online first.** Phase 0 gets a live link before any changes, so you always have something to submit.
- **Push back on the plan.** Devin has to wait for your OK. Cut or change at least one thing for a reason you can explain, since FileSure scores how you steer the AI.
- **Keep time for the video.** Stop Devin with about 90 minutes left, then record and upload. If you have less than that now, submit the prototype as it is.
- **Gather your chats.** Export this one, the Helium one and the Devin session into `ai-chats/`.

> File: [/mnt/user-data/outputs/BUILD_PROMPT.md](https://claude.ai/api/organizations/7e35c6c1-c3e7-4a56-9304-898ed072e6db/conversations/1da0cda7-135d-3a1c-b72d-4fbc13fda342/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2FBUILD_PROMPT.md)

> File: [/mnt/user-data/outputs/filesure-prototype.zip](https://claude.ai/api/organizations/7e35c6c1-c3e7-4a56-9304-898ed072e6db/conversations/1da0cda7-135d-3a1c-b72d-4fbc13fda342/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Ffilesure-prototype.zip)

> File: [/mnt/user-data/outputs/companies.csv](https://claude.ai/api/organizations/7e35c6c1-c3e7-4a56-9304-898ed072e6db/conversations/1da0cda7-135d-3a1c-b72d-4fbc13fda342/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fcompanies.csv)

Powered by Claude Exporter (https://www.ai-chat-exporter.net)
