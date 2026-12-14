# Working on this repository

Marketing site for Sevenam. **Static HTML, no build step, no dependencies.** Vercel
serves these files directly: pushing to `main` deploys to https://sevenam.com.au
within about a minute. There is no staging environment, so a bad push is live.

The one exception to "static" is `api/lead.js`, a Vercel Node function that receives
the finished application. It has no dependencies either: no `package.json`, global
`fetch`, `module.exports`, so the no-build-step rule still holds.

## Before you commit, always

```bash
node tools/build-pages.js && node tools/check.js
```

If you edited `site.js`, the build step is not optional: see below.

Takes about a second, needs nothing installed. It verifies every internal link and
asset resolves, `sitemap.xml` matches the pages that exist, no redirect shadows a
real page, JSON-LD parses, titles and descriptions are unique, each page has exactly
one `<h1>` and a correct canonical, and, importantly, that every FAQ answer claimed
in `FAQPage` schema is actually visible on the page. It also fails if
`vercel.json`'s `framework` is anything other than `null`, that every file in `api/`
loads and exports a handler, and that none of them contains what looks like a
hard-coded API key. CI runs the same script.

## Two kinds of page: do not confuse them

- **19 hand-authored pages** came from a Claude Design handoff bundle. Edit their HTML
  directly: `index`, `paid-ads`, `apply`, `pricing`, `system`, `install`, `check`,
  `about`, `learn`, `glossary`, `agency-fee`, `what-are-meta-ads`,
  `facebook-ads-agency`, `ecommerce-facebook-ads-agency`, `ai-marketing-agency`,
  `facebook-ads-sydney`, `facebook-ads-for-tradies`, `tools`, `creative-cost`.
  `paid-ads` was **copied from `index.html` on 6 December** so the design could not
  drift, then re-headed. The two still share most of their markup: a fix to one
  usually belongs in the other.
- **67 generated pages** (other cities, industries, head terms, guides, markets) are built from
  data in `tools/content/*.js`. **Editing their `.html` directly is wasted work**: the
  next `node tools/build-pages.js` overwrites it. Edit the content file, then rebuild.

`tools/build-pages.js` also rewrites `sitemap.xml` and prunes redirects that would
shadow a page. `tools/layout.js` lifts the nav, footer and stylesheet out of
`facebook-ads-sydney.html` at build time, so generated pages cannot drift from the
design, but it also means **breaking that file breaks all 67**.

## Things that will silently break the site

- **Never splice `site.js` by index on a generic function name.** An edit that
  did `s.index("    function apply() {")` matched `setupGlossary`'s copy, which
  appears earlier in the file, and spliced across it: leaving **two** copies of
  `setupCaseCards`, `setupCalculators`, `money()` and `COMPUTE`, and 2,025 lines
  where there should have been 1,328. Declarations hoist, so the *second* copy
  won and the fix that was supposed to have shipped never ran. `node -c` passes
  on a file like that, and so does `check.js`. The guard is to count:
  `grep -c "function setupX()" site.js` should be 1 for every function, and
  `COMPUTE` must appear once because it is already mirrored in `layout.js`.
- **Test the JS path with the theme stylesheet neutralised.** The case-study
  one-column rule exists in both CSS and JS on purpose, so a Chromium check
  cannot tell you which one is working: that is how a broken JS fix was
  reported as verified. The harness blanks `#sv-theme`'s `minmax(min(` rules
  before asserting.
- **A `site.js` edit without rerunning `node tools/build-pages.js`.** `site.js` is
  served `max-age=3600`, so for an hour after a deploy a returning visitor runs the
  *previous* file against the new HTML. Anything JS-rendered then shows as an empty
  box with no error: this shipped once, and `/pricing-call` went live as a heading
  with no email field under it. Every page therefore carries `/site.js?v=<hash>`,
  stamped from the file's own content by `build-pages.js`, including the 18
  hand-authored pages, which is why the build step matters even when you changed no
  content. `check.js` fails on a stale stamp. The tag is matched on the prefix
  `<script src="/site.js` with no closing quote (`SITE_JS_TAG`); adding the quote
  back breaks the shell lift in `layout.js` and with it all 67 generated pages.
- **The analytics tag is stamped after the `site.js` tag, never before.**
  `stampAnalytics()` in `tools/build-pages.js` puts
  `<script defer src="/_vercel/insights/script.js">` on all 85 pages, because the site
  has no build step and no `package.json`, so the script tag is the only way in.
  `layout.js` lifts the footer as everything between `</main>` and `SITE_JS_TAG`, so a
  tag inserted *above* that marker gets swept into the footer and duplicated onto all 67
  generated pages. It is idempotent, so a rebuild does not stack copies.
  **Web Analytics is enabled on the project and collecting.** Do not conclude
  otherwise from the API: `aggregate_pageviews` and `count_pageviews` both answer
  `404 Web Analytics not found` for this project while the dashboard shows real
  numbers, because the Web Analytics *query API* is not available on the Hobby plan.
  That 404 says nothing about whether the feature is on. It was read as "not
  enabled" twice, and sent Josh to flip a switch that was already flipped. Read the
  figures in the Vercel dashboard under the project's own Analytics tab, or ask him,
  and treat the API as unavailable until the project is on Pro.
- **`"framework": null` in `vercel.json`.** The Vercel project's preset is Next.js.
  Without this override, every deploy runs `next build`, finds no `package.json`, and
  fails. Do not remove it.
- **`/img/*` is served `immutable` for a year.** Replacing an image in place is
  invisible to anyone who has already loaded the page. Give the new file a new name:
  the two homepage images carry a content hash for exactly this reason.
- **A `<button>` does not inherit `color`.** The UA sheet gives it `buttontext`,
  i.e. black. `setupProducts()` wraps each pricing card's head in one, so anything
  moved inside that carries no colour of its own renders black, which is how
  "From $5,000" shipped invisible at 1.06:1 on the dark tier. The head now sets
  `color:inherit`; don't remove it.
- **Contrast is not only text.** WCAG 1.4.11 wants 3:1 on the boundary of a
  control that its outline is the only marker for. The dark form inputs were
  `#232320` on Ink at 1.26:1 and the secondary hero button `#55554F` at 2.64:1:
  both now resolve through `--sv-control-edge` (or `#6B6B63` where `site.js`
  builds them). Card hairlines are deliberately left alone: a card with its own
  fill is not identified by its border, and decoration is exempt. Text-only audits
  will not catch any of this: check placeholders, borders and both viewports.
- **`#55554F` is the Paper body token and fails on Ink at 2.64:1.** It had leaked
  onto dark surfaces on all 85 pages. The theme layer now resolves both muted greys
  through inherited custom properties (`--sv-muted`, `--sv-faint`) set by whichever
  background-setting ancestor is nearest, so a white card inside an ink section and a
  dark card inside a paper section both come out right. That only reaches inline
  styles written as `color: rgb(85, 85, 79)`: colours built in `site.js` are hex and
  bypass it, so pick the correct one there by hand.
- **A grid item will not shrink below its own min-content width** unless told it
  may, and a track that cannot shrink pushes the grid past its container. Chromium
  resolved the homepage case-study strip to one column on a phone; Safari widened
  the layout viewport instead and rendered two columns with the second sliced off
  screen, the visible card wrapping one word per line. `min-width: 0` on every
  grid child in `main` is the engine-independent fix, and `grid-column: span 2` is
  neutralised below 829px so `auto-fit` cannot be asked for a second track it did
  not create. Reported from a real iPhone; it does not reproduce in Chromium at
  any width, so do not "simplify" either rule away because a desktop check passes.
  **`min-width: 0` was not the whole fix.** It shipped, and the two-column slice
  came back from the same phone. Those grids are `minmax(min(240px, 100%), 1fr)`,
  and WebKit will not resolve that `100%` against a container it does not yet
  treat as definite: it keeps the pixel floor, fits two tracks it has no room
  for, and overflows. So `theme.js` now names one column outright below the width
  where a second could honestly fit: `[style*="minmax(min(3"]` at ≤719px and
  `[style*="minmax(min(2"]` at ≤599px. That substring hits the ~100 card grids and
  **none** of the small stat grids, which are `minmax(180px, 1fr)` and are meant to
  sit two-up on a phone: forcing those to one column is what made the page longer
  last time. Verified 390→1280: 1 / 2 / 3-4 tracks, no overflow at any width.
- **Section padding is not the lever on page height.** It is 1,228px of an
  18,856px homepage: 6.5%. A blanket `padding: 80px` on mobile sections made the
  page *longer* (19,176px), because most sections deliberately carry
  `padding-top: 0` so a stacked run does not double up. Measured and reverted.
- **The nav has three coupled numbers and they must stay equal.** The page
  stylesheet's media query, the one in `tools/theme.js`, and the `matchMedia` in
  `setupNav()` are all **939/940px**, because 940 is the first width where the logo,
  **eight** links and the button fit on one line. It was 830 with seven; adding the
  Automation tab moved it. **Add or rename a nav link and you must re-measure and
  move all three**: the measurement is a 20px sweep of `[data-nav-bar]` height,
  looking for where it stops being 103px and becomes 65px.
  **That sweep no longer works on its own, measured 2 December.** `setupNav()` now
  builds a hamburger below the breakpoint, so with JS on the bar is 65px at every
  width and there is no 103px state to find. Measure with **JavaScript disabled**
  and a fresh page per width (reflow carries over otherwise), watching whether
  `[data-nav-links]` sits on its own row. Measured that way the current nav:
  **seven links plus the Get started button**, not eight links: fits on one line
  down to about **910px**, so 939/940 is conservative by ~30px rather than exact.
  That slack is why swapping a label of the same length needs no re-measure. The
  numbers were left at 939/940: moving them down to the true fit buys nothing and
  risks the capsule bug described below.
  They were once 780 and 640, and in the 140px between them the nav was a fixed
  999px-radius pill wrapped to three rows and 152px tall: the capsule broke, and
  since the hero only takes back a fixed 128px, the nav sat on the `h1`.
- **Below that width the nav is a hamburger**, built by `setupNav()` in `site.js`
  and never in the HTML. All of its styling is scoped to `[data-nav-ready]`, an
  attribute only that function sets, so with JS off there is no dead button and the
  links stay the scrolling row they were. The panel closes on link click, Escape,
  an outside click, and on crossing the breakpoint.
- **`data-` attributes are behaviour hooks**, not styling: `data-reveal`,
  `data-faq-item` / `data-faq-toggle` / `data-faq-sign` / `data-faq-answer`,
  `data-clock`, `data-approve`, `data-act`, `data-ad-drift`, `data-parallax`,
  `data-out`, `data-tab`, `data-range`, `#book-root`, `#pricing-call-root`, `#adlib-root`, `#concepts` and the `data-cc` / `data-ccrange` hooks on the creative
  calculator,
  `#pct-block`, `#flat-block`. Remove one while editing markup and the feature
  detaches with no error.
- **`agency-fee.html` carries the calculator's figures in the HTML**, so the page is
  correct before JS runs. Change the default percentage in `site.js` and you must
  update those baked-in numbers too, or the page flashes stale values.
- **FAQ answers must be in the HTML**, collapsed client-side rather than omitted.
  Structured data has to reflect what a visitor can see.
- **A price can survive in JSON-LD after the copy is changed.** `/install` still carried
  `"price": "19500"` and `/check` `"price": "1000"` in an `offers` block long after both
  numbers were taken out of the visible page. Grep the `<script type="application/ld+json">`
  line, not just the body. The only `price` values left are `"0"` on the two free
  calculators, which are true.

## Content rules: these are load-bearing

- Copy on the money pages is written against search terms. **Do not rewrite it for tone.**
- **No page promises a morning read any more, decided 14 December.** The mechanic
  is real and gets explained on the call; the name stays ambiguous. About 180
  strings came out across the four content files, the 19 hand-authored pages,
  `site.js`, `tools/layout.js`, `tools/build-og.js` and `tools/build-llms.js`:
  every `7am`, `07:00`, `06:57`, "before you are up", "before your morning",
  "before your day starts", "before the office opens", "before you've had
  coffee", "every morning", "each morning", "every night", "overnight", "first
  thing", "while you sleep". What replaces them is the substance that was
  always the claim: **the account is read continuously, the decisions are
  written down with the numbers behind each one, and nothing moves until you
  approve it.** "Daily" survives where it is a cadence rather than a time of
  day, because a daily decision instead of a weekly one is the argument and the
  hour it lands is not. `/pricing`'s "The daily decisions" is a product name and
  stays. Grep for `7am`, `07:00`, `morning`, `overnight` and `coffee` before
  believing a new page is clean: the first three sweeps each missed a phrasing.
  The hero no longer counts to a time, it counts the decisions found and then
  empties to zero; its hooks are `data-readout` / `data-readout-label`.
- **No price of ours is published anywhere, on purpose.** The setup is one fixed fee,
  the daily decisions a flat monthly, creative priced by package, and marketing
  automation bespoke: all of it **quoted after we read the account**, none of it as a
  figure on the site. The three numbers were published, then removed again in favour of
  taking the lead first and costing it in the reply. This has now oscillated twice, so
  treat it as a decision rather than an oversight: **do not reintroduce a figure because
  a page feels like it is missing one.**
  If they are ever published again, they have to go back in all of these at once, which
  is the list they were stripped from: `/pricing` (hero line, three card figures and
  sub-labels, the section copy, and the FAQ answer, which also lives in the page's
  `FAQPage` JSON-LD, so both copies must match or `check.js` fails), `/install` (the
  display figure and an `offers` block), `/system` (the sentence and an `offers` block),
  `/pricing-call` (in `tools/content/services.js`, not the HTML), `/agency-fee`, the
  five `digital-marketing-agency-<city>` FAQs and the "What does it cost?" FAQ in
  `services.js`, and the `WANTS` options in `site.js`. `check.js` catches a JSON-LD
  answer that no longer matches the visible one; it cannot catch a stale number, so grep
  for `19,500`, `2,500`, `5,000` and `49,500` before you believe the site is clean.
- **`/agency-fee` shows no total of ours.** It used to carry `$49,500`, the Install plus
  twelve months of decisions, baked into the HTML. The calculator in `site.js` computes
  only the *other* agency's side, which is the whole point of the page: it prices what a
  percentage costs them, and ours is a fixed fee quoted after we read the account.
- No price belongs on the homepage, or in any CTA button label. With nothing published,
  the CTA is the default **"Get started"** from `tools/layout.js` and every card and
  closing button routes to `/apply`.
- Market rates on the cost pages are other agencies' typical ranges, attributed to the
  business that published them, and are **not** covered by the rule above: those stay.
  So do client spend ranges like "$30k–$500k a month".
- **Do not write the fee model as a vow.** "Never a percentage of spend" was removed from
  ~140 places; fees are **"priced to the work"**: full stop, no "rather than your budget"
  clause, which was itself cut from 30 places for defining us against other agencies. Absolutes foreclose
  the managed line. Grep loosely before declaring it clean: three separate sweeps missed
  phrasings like "never a share of your spend" and "your fee will never take a cut".
  Describing what *other* agencies charge is not the vow and stays: the quiz option
  "An agency on a percentage of spend", the cost-page ranges and the FAQ questions
  written in a prospect's words are all about them, not us.
- **No form on the site may discard what someone types.** `/check` carried five fields
  and a "Continue to payment" button with no `action` and no handler behind it: it
  looked live and went nowhere. It is now a panel that routes to `/apply`. The only
  real forms are built in `site.js` (`#book-root`, `#pricing-call-root`) and POST to
  `/api/lead`; there is no `<form>` element in any `.html` file, and that is the check.
- Case studies: SRW, knest.ai, Online Model Academy only. Never a client's revenue.
- Sydney-based, working wherever the auction runs. Australian-based, not Australian-only:
  the AU-targeted pages keep their local copy because that is the ranking strategy, but the
  global positioning lines must not read as a limit. No phone number in body copy.
- **No em dash anywhere, ever.** Josh's rule, set 7 December. There were 3,400 of
  them across the built pages and they are one of the loudest tells that copy was
  machine-written. The sweep that removed them used a **colon where the clause
  elaborates** ("built inside your own Business Manager: the account, the pixel")
  and a **comma before a connective** ("the tracking is wrong, and in most accounts
  we read it is"). `check.js` now fails any page containing one, or a `&mdash;`
  entity, so this cannot come back a page at a time. The **en dash stays**: it is
  correct in a numeric range. The rule covers the repository too, this file
  included, because a style guide written in em dashes teaches the next session to
  use them.
- **Stale names hide in JSON-LD as well as in `og:`.** The homepage and `/paid-ads`
  both carried `"@type":"WebPage","name":"Sevenam: Meta Ads Systems You Own"` three
  repositionings after the title changed. `check.js` compares neither `og:title` nor
  the WebPage name to `<title>`, so change a title and grep the JSON-LD line too.
- No emoji, no "AI-powered" filler, no urgency theatre.
- Exactly one hero CTA and one closing CTA per SEO page. A mid-page CTA block was
  deliberately removed from 34 pages; do not reintroduce it. `/pricing` is the one
  exception: each of the four product cards carries its own "Get the numbers" pill,
  because a card that describes a product and shows no price is a dead end without
  one. They are built in `setupProducts()` with `createElement`, never inserted into
  `pricing.html`: placing an element before a card's closing tag needs a regex tag
  walk that has now put content in the wrong place twice on this file.
- **Every primary CTA carries `AUDIT_LINE`**: one constant in `tools/layout.js`
  rendered under the hero and closing buttons, plus 28 hand-written copies across
  the 18 hand-authored pages and one above the form on `/apply`. It says what four
  fields buys: whether you qualify for a free marketing technology, systems and
  performance audit. The wording is legally deliberate: **"whether you qualify"**
  and **"at our discretion and in limited numbers"** keep it an invitation to be
  assessed rather than an offer to supply, the same discretion the audit table on
  `/marketing-automation` is written to preserve. Do not soften it to "get your
  free audit". All 85 pages carry it; grep before assuming a new one does.
- **GST notes went with the prices.** With no figure on the page there is nothing to
  qualify, so `/pricing`, `/install`, `/system`, `/agency-fee` and `/pricing-call` no
  longer mention GST. Publish a figure again and it needs the treatment stated, or the
  pages contradict each other.
- **`/apply` is the short form, and it is the only form.** Four fields on one
  screen, work email, website, monthly spend, which product, built by
  `setupShortForm()` in `site.js` and mounted on `#book-root`. `/pricing-call`
  mounts the same form on `#pricing-call-root`; `source` is the only thing that
  tells the two apart downstream.
- **The five-question quiz was deleted, on purpose.** It was 524 lines of
  `site.js`, `QUESTIONS`, `VERDICTS`, `verdict()`, `#apply-root`, served on all
  every page, and it stood between a visitor and any capture at all before a single
  lead had come in. Removing it took `site.js` from 79KB to 47KB. It is in git if
  it is ever wanted back; **do not resurrect it from memory**, and do not add
  qualifying questions to the short form without being asked: reducing friction
  was the whole point. Nothing on the site may say "five questions" any more; that
  phrasing was the default secondary CTA in `tools/layout.js`, so it was on 60-odd
  pages and had to be swept.
- **Every CTA routes to `/apply`, and now there is only one exception.**
  `/pricing-call`'s hero CTA points at its own `#pricing-call` form, because that page
  exists to answer a price query in place. Everything else, including `/pricing`'s
  hero CTA and its four card CTAs, goes to `/apply`, which is no longer the
  five-question application it was when those exceptions were written. The
  `ctaHref` / `ctaLabel` overrides in `tools/layout.js` default to `/apply` /
  "Get started"; keep it that way.
  There is still no direct calendar booking anywhere, on purpose: capture the email
  first, then Josh replies with a time.

`tools/layout.js`'s `walkthrough()` renders the one on `/meta-ad-library`: numbered
steps beside a labelled diagram of the Ad Library's three controls, plus
`#adlib-root`, which `site.js` fills with a search that builds a real prefilled
`facebook.com/ads/library` URL. The two things that make an Ad Library search fail
are both in the query string: no `country` (it defaults to the viewer's, so an
Australian advertiser searched from elsewhere looks dormant) and no
`active_status=active`, so the link sets both. The diagram is **drawn from our
tokens, not screenshotted**: Meta moves that interface, and a stale screenshot of
someone else's product ages worse than the shape of it. The block is opt-in: only
pages that set `walkthrough` render it, and `tools/content/guides.js` has to pass the
key through `build()` or it is silently dropped.

Three pages carry a calculator: `/what-is-roas`, `/facebook-ads-cost-australia`
and `/social-media-management-cost`. The markup is built once by `roasCalc()` in
`tools/layout.js` and driven entirely by the page's `fields` and `outputs`; the
only thing that differs per page is the arithmetic, which lives in a `COMPUTE`
map keyed by `id`. **That map is mirrored in `site.js`**: layout renders the
defaults at build time so the page is right before JS lands, and `site.js`
recomputes on input. Two copies of the same formula is a drift risk, so the guard
is a test that loads each page with JavaScript disabled and diffs every output
against the scripted render; run it after touching either copy. `data-calc` on
the section picks the formula, `data-roas` marks an input, `data-rout` an output,
and a `<key>Tone` field in the result recolours `<key>` (that is how break-even
goes red). Adding a fourth calculator means a `COMPUTE` entry in both files and
nothing else.

`dataTable()` has two modes. The default right-aligns every column after the
first, holds each cell on one line and uses tabular figures: right for money,
wrong for sentences. `wrap: true` gives a prose comparison: left-aligned, cells
allowed to break, no tabular figures. Both keep the `overflow-x: auto` container,
so a wide table scrolls inside itself rather than pushing the page sideways on a
phone. Six pages use the wrapping mode.

`setupGlossary()` builds the filter on `/glossary` from `[data-term]` rows. The
field is created in `site.js`, never in the HTML, so a visitor without JS gets the
complete list rather than a search box that does nothing. It matches the whole
row, term and definition, because someone half-remembering "the unstable period
after a change" should find Learning phase without knowing its name.

`systemMap()` in `tools/layout.js` draws the three-part diagram on
`/marketing-automation`, in, repository, out, with the approval gate under it. It
is a CSS grid rather than an SVG so the text reflows and stays selectable, and it
is **drawn from our own tokens rather than a wall of vendor logos**: the tools
underneath a build differ for every client, so a fixed logo wall would be wrong for
most of them and stale the moment anyone rebrands. Same call as the Ad Library
walkthrough. Opt-in like the other blocks: only a page that sets `systemMap`
renders it, and `services.js` must pass the key through `build()`.

`phases()` and `qualifier()` are the two components that turned the rest of
`/marketing-automation` from copy into process. `phases()` draws the engagement
as a four-phase rail, workshop, audit, build, training and handover, each with
its duration and the things that actually change hands in it; it replaced seven
flat numbered cards. `qualifier()` replaced the audit `dataTable`: same
sentences, arranged as what-it-covers chips over two contrasting columns, because
a table is right for figures and wrong for an offer somebody has to decide about.
**The discretion paragraph travels with that block**: "at our discretion, in
limited numbers" and "nothing on this page is an offer to supply it" are what
keep it an invitation to be assessed.

Both are written in the homepage hub's language, a dark panel on paper, volt
eyebrows, hairline nodes, deliberately. That diagram is the part of the site
people report understanding immediately, and a second visual vocabulary would be
a worse answer than reusing the one that works. The rails and columns are plain
grids with no absolute widths, so they collapse to a stack on a phone with
nothing to redraw.

`explainer()` and `accordion()` in `tools/layout.js` are the other two blocks on
`/marketing-automation`, added because the page was one dense diagram and two long
prose sections. The explainer is three before/after cards under the hero, by hand
today, once it is built, why that is worth money, and it renders **above** the
prose on purpose. `systemMap` moved up with it: it used to render after the tables,
which put the only picture on the page below everything it introduces.

**Sections rotate through three shapes by position, changed 7 December.**
`renderSection(s, i)` picks `statement()` at `i % 3 === 0`, `columns()` at 1 and
`spec()` at 2, so no two consecutive sections are the same object. That is the
second attempt at this problem and the first one was wrong: making `columns()`
the default fixed the empty right half of the container but left three
identical two-column blocks in a row, which read as one block repeated and was
worse than what it replaced. **The problem was sameness, not word count.**

`statement()` opens: the first paragraph is promoted, the rest drops to a quiet
right column, and the list becomes a row of numbered cards. The promotion is
conditional on the paragraph being **180 characters or less**, because these are
written as prose rather than as pull quotes and a long one set at 34px is ten
lines of display type, heavier than the wall it was meant to replace.
`spec()` closes the run: short intro, then the items two-up with the ordinal set
large and quiet. Its numerals are `#8A8A82` on paper, not hairline, which was so
faint it did not register.

**The only numerals anywhere are ordinals.** This site has no metrics it is
allowed to publish, so a figure used as a graphic device would have to be
invented, and 01/02/03 is the honest version of that.

A section with fewer than two paragraphs or fewer than three items still renders
through `prose()`, since it has nothing to fill a second track with.
`render: 'prose' | 'columns' | 'statement' | 'spec'` forces any of them.

**`columns()` stopped being opt-in on 7 December.** It is `prose()`
in two columns, and `renderSection()` picks it automatically for any section with
**two or more paragraphs and three or more list items**, which is the shape of
113 of the 130 prose sections in the content files, with 15 more at three
paragraphs and a list and only 2 at one paragraph. `render: 'prose'` forces the
single column back; `render: 'columns'` still works and is now redundant.

That change is the answer to "one page was designed and the rest were typeset".
Before it, every structural component here was used by one or two pages:
`systemMap` 2, `phases` 2, `qualifier` 2, `explainer` 2, `accordion` 2,
`foldProse` 1, `topTables` 0, and the other 77 generated pages were a heading,
two paragraphs at 62ch and a list down the left of a 1240px container. **No copy
was touched**, only what it renders into, which is what keeps it compatible with
the rule that money-page copy is written against search terms.

The risk to re-check if this is ever changed again is `setupFolds()`: verified
after the switch that `/marketing-automation`'s `[data-fold]` still has exactly
four children, and that no page overflows at 390 or 1280. Auto-flow puts the heading and first paragraph on the top
row and the second paragraph and the list on the second, which fills a 1240px
container that a 62ch prose column leaves half empty. Three variants keep the
three uses on `/marketing-automation` from reading as the same block three
times: plain dots, `numbered: true`, and `accent: true` for volt. **Do not wrap
the prose in a column div.** The direct children of `[data-fold]` have to stay
`h2, p, p, list`, because `setupFolds()` keeps the first two and folds
`slice(2)`; a wrapper leaves two children, `slice(2)` comes back empty, and
every fold on the page stops working with no error. For the same reason nothing
is pinned with `grid-row: 1 / -1`: `theme.js` collapses the grid by rewriting
`grid-template-columns`, and a pinned item would then sit on top of the heading.
The track minimum is 380px because 1240px fits three tracks of anything under
371px, and a two-child grid with three tracks leaves a dead column.

`sectionsSplit` is how many sections render above `phases()` instead of below
it. Only `/marketing-automation` sets it, to 1: `systemMap` and `phases` are
both ink, and stacked they read as one long dark run with a notch cut in it.
The page's `s2` is `tone: 'paper'` for the same reason: four ink blocks cannot
alternate with two paper ones. It defaults to 0, so every other page keeps the
order it had.

**The one-column rule for the case-study strip is enforced in `site.js`, not
just in CSS.** The theme stylesheet names one column below 720px via an attribute
selector on the inline style; that rule is in the shipped HTML and Chromium obeys
it, and the strip still came back two-up from a real iPhone with the cards
squeezed to 131px and 206px. Whether that is a stale cached document or WebKit
reading the selector differently, the stylesheet is not something to depend on
here: `setupCaseCards()` now sets `gridTemplateColumns` directly, which beats an
inline style without needing a selector to match, and `site.js` is content-hash
stamped so it is never the stale half of a deploy. The CSS rule stays for the
no-JS case. Do not remove either.

Two more collapses, both in `site.js` and both keyed to the same **719px** the
card grids use. `setupCaseCards()` folds the homepage case studies on a phone:
each keeps its name and headline number, the rest goes behind a toggle, and it
comes back whole above the breakpoint. Forcing one column had cut the slicing
bug and left 2,606px of stacked cards; this takes that to 688px. `setupFolds()`
does the same for any prose section rendered with `fold: true`, heading and
first paragraph stay, the rest folds, and only `/marketing-automation` sets it,
via `foldProse` in `services.js`. Both build their toggles in JS and touch no
markup, so with JS off every section is simply whole, and both handle the two
card shapes by counting children rather than by adding hooks. **Fold inside the
element the content already sits in**, or it loses that element's padding and
renders full-bleed.

**Both image slots are filled as of 7 December.** `img/automation-whiteboard-a2.jpg`
was generated with Higgsfield and fills the `figure` slot, under the caption that
was already written for it. Three more were generated in the same pass and are in
`img/`: `morning-approve-a2.jpg` (a person approving the day's decisions on a phone
before sunrise), `workflow-wall-a2.jpg` (a pinned pipeline connected by thread) and
`creative-review-a2.jpg` (two people reviewing a grid of product stills on a monitor).
They are photographic, carry no legible text or logos, and depict the work rather
than any result, which keeps them clear of the no-figures and no-client rules.

**The `-a1` set was replaced the same day because it looked generated, and the
cause was a default, not the prompt.** `gpt_image_2_6` defaults to
`quality: "low"` and `resolution: "1k"`, and neither was overridden: that alone
produced the plastic, stock-perfect look Josh rejected. **Always pass
`quality: "high"` and `resolution: "2k"` explicitly.** A pair at those settings
is 4 credits against 1.5 at the defaults, the account is on ultra with ~1,950
credits, so there is no reason ever to shoot the cheap tier.

**`flux_2` at `variant: "max"` was tested head to head and lost**, at 12 credits
a pair. It is grittier and in some ways the more convincing photograph, but it
writes invented UI chrome and brand-shaped packaging into every screen it draws,
which fails the no-logos rule outright. Use `gpt_image_2_6`.

**The prompt lesson is the opposite of what the first pass assumed.** Words like
*editorial*, *premium*, *cinematic* and *muted grade* push the model toward
stock perfection, which is the tell. What works is describing real camera
behaviour and real mess: name a body and a lens with an aperture
("Canon EOS R6, 35mm at f/2"), say available light only, ask for slight
underexposure lifted afterwards and visible sensor noise in the shadows, put
someone mid-gesture or half turned away rather than posed, list mundane clutter
(tangled cables, a scratched desk, a jacket on a chair back, a mug ring), and
crop something awkwardly at the edge of frame. Keep saying **"no legible text,
no words, no logos"** explicitly: that part of the older note was right, and for
anything with handwriting in it, add that the writing is small, hurried and too
smudged to read. Generate in pairs and pick.

**The older note said the slots were empty.** Two slots exist:
`figure` (the whiteboard system sketch, after `systemMap`) and `workshopFigure`
(Josh running the mapping workshop, after the deliverables).
`img/automation-workshop-a1.jpg` landed on 6 December, resized to 1600px and
re-encoded from the 4.3MB PNG the generator returned. `figure` has no chosen
image yet, and the page is correct without one: `figure()` renders nothing when
the file is absent. Do not swap either slot for a hotlink to someone else's CDN.

**The CDN is no longer blocked, whatever an older note said.** The environment's
allowlist now carries `d8j0ntlcm91z4.cloudfront.net` and
`d2ol7oe51mr4n9.cloudfront.net`, so a generated image can be pulled straight into
the container with `curl` and committed: there is no need to ask Josh to
download anything. **PIL is installed but its C extension is broken** (`cannot
import name '_imaging'`), so resize with ImageMagick:
`convert src.png -resize 1600x -strip -interlace Plane -quality 82 out.jpg`.

**Both slots are `.jpg` on purpose.** The generated sources are 5.8MB and 8MB
PNGs: a photographic render has no business being a PNG, and `img/*` is served
immutable for a year, so shipping the original would put that weight on the page
permanently. Resize to about 1600px and convert before committing; macOS has
`sips` built in and needs nothing installed. And the extension has to match the
actual encoding: saving a PNG as `.jpg` makes Vercel serve `image/jpeg` for a
file that is not one.

`figure()` renders an image **only if the file exists on disk** at build time.
That is how `/marketing-automation` carries a slot for a whiteboard render the
build container cannot fetch: drop the file into `img/` and rebuild, and it
appears with no code change. Never reference an image that is not there:
`check.js` fails a missing asset, and a broken image is worse than none.

`dataTable` takes an optional `cta`: one inline link under the note, not a
button. The audit block described something free and offered no way to ask for
it, the same dead end `/pricing`'s cards had. A text link fixes that without
reintroducing the mid-page CTA block that was deleted from 34 pages. `topTables`
renders a table high, just under the explainer, instead of after the prose;
only the audit block uses it, because an offer four screens down is not an offer.

The accordion **reuses the FAQ hooks** (`data-faq-item` / `-toggle` / `-sign` /
`-answer`) rather than inventing its own. `setupFaq()` in `site.js` already scopes
open/close by `parentElement`, so several accordions coexist on one page with no new
JavaScript, and with JS off every answer is simply visible. Both blocks are opt-in
and only the automation pillar sets them.

**Six market pages** cover New Zealand, Singapore and Malaysia, two each: a
performance/Meta page and a marketing-automation page. They are written to real
structural differences: NZ saturates because the audience is small, Singapore is a
small audience with well-funded regional competitors, Malaysia has cheap media and
a marketplace habit that eats margin: **not one template with the country swapped**,
which is thin content and reads like it. Every one of them says plainly that Sevenam
is Sydney-based and remote with no local office; do not soften that into implying a
local presence.

`/marketing-automation` is the second service pillar and the only page with a
**bespoke** price: there is deliberately no figure on it, because the work depends
entirely on the client's existing stack. Do not give it one. It also carries the
**free systems audit**, which is offered at Sevenam's discretion and in limited
numbers: the table and its note are written so the page is not an offer to supply,
and the fifteen-minute call is where qualifying is decided. If that copy is
softened, the discretion has to survive it. Josh should have a lawyer read it if it
ever matters commercially: it is written carefully, not written by a solicitor.

## Positioning: `/services`, and the two blocks that leaked Meta everywhere

**Positioning was decided on 2 December and refined twice on 3 December.** The site
sells the whole system, not Meta ads. The second refinement matters most and reversed
the first one:

**Sevenam is a growth marketing agency that uses AI. It is not an AI company.** The
headline briefly read *"We run your marketing with AI. You approve it at 7am."* and
Josh killed it for a good reason: **leading with "AI runs your marketing" triggers the
exact fear the buyer already has**: AI slop, and nobody in control. The reassurance
was in the second clause, a sentence too late. The identity is the marketing outcome;
AI is the method; **human control is the reassurance and it has to land first**. The
homepage now reads *"A growth marketing agency. The AI reads. You decide."* with
*"Nothing moves until you approve it"* emphasised in the lead, and the approval card
beside it proves the claim rather than rescuing it. **Do not reinstate an AI-first
headline.**

**`growth marketing agency` is 150 a month at difficulty 56**: low volume and hard,
the worst pairing, in the same family as `growth systems` at 20. That is fine, because
the homepage headline is the positioning layer and will never rank for anything but
the brand. **It must never become an SEO bet.** Related, and much more interesting:
`digital marketing agency` is **6,700 a month at difficulty 1** with traffic potential
3,900, and `/digital-marketing-agency` already exists and sits at position 11.4. That
is one of the largest winnable terms on this site and it is already built.

The service organising idea underneath the headline is still AI, not a list of agency
service lines. The first draft of `/services` listed five services the way a
capabilities page does, which is the conventional taxonomy and buries the argument.
Josh's framing, which the page now uses, is two categories: **the AI services a
business needs now** (automation, agents, visibility in AI answers) and **the gaps in
standard marketing services that AI closes**: an account read every morning instead
of weekly, creative in market weekly instead of fortnightly, a written decision
instead of a monthly deck. The second category is the larger half and is invisible if
you treat AI as a new product to sell rather than as a different cost of doing the
existing job. **The ads stay spoken about throughout**: they are the lead example of
a standard job AI does better, not something the broadening demotes.

**The two layers do different jobs and must not be confused.** The homepage, hero,
nav and `/services` are the *positioning* layer: what a referral, a direct visit or
an assistant reads to learn what the business is. The 87 SEO pages are the
*acquisition* layer, written against search terms. Broadening positioning does
**not** license rewriting the money pages: `growth systems` is 20 searches a month
and can carry a homepage but can never carry a ranking.

`/services` is the hub, generated from `tools/content/services.js` like any other
service page: no new layout component, just `related` doing the card grid. It is
deliberately the only page that describes the whole range.

**`SUPPORT` and `OWNERSHIP` are the trap.** Both are constants in each
`tools/content/*.js`, rendered on all 70 generated pages, and both were written for
an advertising page:

- `SUPPORT` is the hero sub-lead. It said *"Sevenam installs a Meta advertising
  system on your own ad account"*: the single most repeated positioning sentence on
  the site, and it was appearing under the hero of `/marketing-automation`,
  `/ai-search-optimisation`, `/social-media-automation` and the three automation
  market pages, telling those visitors the business does something else.
- `OWNERSHIP` is the "What you own at the end of it" section. It names the Business
  Manager, the ad account and the pixel: the right asset list on an ads page and the
  wrong one on a page about AI search.

Both are per-page overridable (`p.support`, `p.ownership`). `services.js` now
carries `SUPPORT_BROAD`, `SUPPORT_AUTOMATION` and `OWNERSHIP_BROAD` plus an explicit
slug list that assigns them, so the override is in one readable place rather than
scattered through the page objects, and an unknown slug in that list **throws**
rather than being skipped. The 22 advertising pages keep the originals on purpose.
**Add a non-advertising page and you must add it to those lists**, or it ships
announcing that Sevenam installs Meta ads.

## The homepage split, 6 December

**Josh's call: the homepage was ~80% a Meta-ads argument with a services strip bolted
on, and it did not speak to the range.** The ads story was also the best selling
content on the site, so it was not deleted: it was moved.

- **`/paid-ads` is the old homepage**, copied whole so the design is identical, with an
  ads-specific hero, title, description, canonical and `og:` tags. It keeps the four
  ads sections the homepage lost: *Stop losing a week to every bad ad set*, *You're
  paying 2019 prices*, *Never wait a fortnight for an ad again*, *Where most brands
  start*.
- **The homepage now runs** hero → trust band → **Everything we run** → case studies →
  six things → approval → closing. Services lead, proof follows. It dropped from
  ~18,900px to ~8,200px on desktop.
- **The headline is `A growth marketing agency. Ads, email, automation, AI search.`**
  It has moved three times: *"A growth marketing agency. The AI reads. You decide."* was
  killed by Josh after seeing it live, then `Ads, automation, and getting found by AI.`,
  then the current line, which leads with what the business is and lists the range after
  it. The approval-card visual stays, because the mechanic is worth showing even when it
  is not the headline. **The headline now names four lines and the `<title>` mirrors it**,
  so adding or renaming one means editing the `h1`, the lead, `<title>` and `og:title`
  together: `check.js` compares none of them to each other.

**Email was added to the headline and the services on 12 December, on measured demand.**
Search Console had **142 impressions across email-automation phrasings in the preceding
90 days with nothing on the site answering them**: *email marketing automation agency*
alone was 100 impressions at position 75, and `/email-marketing-agency` was ranking for
a phrase its own `h1` did not contain, which is the identical fault recorded above for
`/ai-marketing-agency`. The page is now headed on the term, it is a card in **the jobs
AI does better** rather than under AI services, and it is listed on `/services`, which
it was missing from entirely. It was already in the footer, which is why a grep for
`email` on the homepage looked like it was covered.

**Two things were found during the split and both are worth knowing.**

**The `og:` tags were stale on every repositioning.** `og:title` still read *"Meta Ads
for Ecommerce Brands: Media Buying + Creative"* long after `<title>` had changed three
times, and `og:description` matched. **`check.js` does not compare `og:title` to
`<title>`**, so nothing caught it. Change a title and change the `og:` pair by hand.

**The fee vow survived three sweeps and was sitting on the homepage.** The trust band
read *"Priced to the work, not your spend"* and *"Triple your budget and our invoice
doesn't move."* That is exactly the "rather than your budget" clause CLAUDE.md says was
cut from 30 places. Now *"Priced to the work"* and *"One fixed fee, agreed before
anything starts."* Grep for `not your spend` and `invoice doesn` as well as the usual
phrasings.

**It survived a fourth time, on `/paid-ads`, found 6 December.** The homepage trust
band was fixed during the split, but `/paid-ads` had already been copied from
`index.html`, so the copy kept *"Priced to the work, not your spend"* and *"Triple
your budget and our invoice doesn't move."* at the same line numbers. Both now match
the homepage. This is what the note above about the two files sharing markup means in
practice: **when you fix one of `index`/`paid-ads`, grep the other immediately**, and
do not trust that a sweep done before 6 December covered `/paid-ads` at all, because
the file did not exist yet.

**Content automation was added on 6 December as positioning, not as a page.** It is a
card on the homepage and an item on `/services`, pointing at
`/social-media-automation`. **Do not build `/content-automation`**: the table above
records it at 80 a month with **traffic potential 0**, and `content marketing
automation` at 60 with 10. It is a service worth naming and a page worth nothing.

## Icons and social cards

`tools/icons.js` is the icon set: 19 stroke-only inline SVGs on one 24x24 grid,
`currentColor`, documented with their rules in `DESIGN.md`. `icon(name, size)`
**throws** on an unknown name rather than rendering nothing. They are on the
homepage service cards, the hub nodes and `related()`'s cards. Before them the
site had 21 SVG elements across 96 pages and no icon vocabulary at all.

The footer lockup and the social cards carry the favicon mark, a volt square
with the ink 7, **not a time**: both used to show an `07:00` chip.


`img/favicon.svg` is the source: volt square, ink 7. The PNGs beside it
(`favicon-32`, `apple-touch-icon`, `icon-192`, `icon-512`) are rasterised from it,
and `site.webmanifest` points at the last two.

`og/<slug>.jpg` is one 1200x630 social card per page, built from that page's own
`h1` and meta description by `node tools/build-og.js`. **Rerun it after changing a
headline**, or the card and the page disagree. It is the one tool that needs
Playwright, it is not part of `check.js`, and the cards live in `og/` rather than
`img/` precisely because `img/*` is served immutable for a year.

`check.js` fails a page with no `og:image` or one pointing at a file that is not
there: a card that 404s renders as a blank box, which is worse than none.

`sitemap.xml` carries a `<lastmod>` per URL, derived in `build-pages.js` from git
rather than mtime: every generated page is rewritten on every build, so mtime would
claim all 68 changed each time one did. A page whose only diff is the `/site.js?v=`
cache-busting stamp keeps the date of its last real edit, for the same reason: dating
everything "today" whenever one script moves is what gets `lastmod` discounted.

## Telling search engines a page changed

`node tools/indexnow.js` pings IndexNow with every URL in `sitemap.xml`, or with
just the paths you name (`node tools/indexnow.js /pricing /about`). Bing removed
its bulk URL submission page and this is what replaced it; Yandex, Seznam and
Naver read the same feed.

**Run it after the deploy is live, never before.** It tells search engines to come
and look now, so a page that has not shipped yet gets re-read as it was.

The key is `7dda69eb31274ca1af96731e66389ffa.txt` at the site root, and it is in
this repository deliberately: the key's whole job is to be publicly fetchable,
which is how it proves the domain is ours. Delete that file and IndexNow returns
403. Nothing else uses it.

## llms.txt, and the AI-search pages

`llms.txt` at the site root is a plain-language map of the site for anything reading
it to answer a question rather than to crawl it. **It is generated** by
`tools/build-llms.js`, which `build-pages.js` runs, and `check.js` fails the build if
it names a page that no longer exists. Titles and descriptions are lifted from the
built HTML, so the file cannot disagree with the pages; the groups and their slugs are
the only hand-kept part.

It lists 27 pages, not all 87, on purpose: llms.txt is a summary, and dumping every
page is the sitemap again, which is already served. A slug listed that does not exist
stops the build rather than being skipped silently.

**It promises nothing.** No assistant is obliged to read it and none will cite Sevenam
because it exists. `/ai-search-optimisation` says exactly that on the page, and the
file is worth keeping for the same reason the page is honest: writing down plainly what
this business does is useful whoever reads it. `robots.txt` already admits GPTBot,
OAI-SearchBot, ClaudeBot, PerplexityBot and Google-Extended.

**Two pages were added on 2 December, both on measured demand:**

- `/ai-search-optimisation`: the biggest opportunity measured for this site. In
  Australia *ai search optimisation* is 700 a month at difficulty 22 with a **$19 CPC**,
  the highest commercial signal in anything scanned here; around it *ai visibility* 400,
  *generative engine optimisation* 600, *llm seo* 350, *geo agency* 300 at difficulty 5,
  *answer engine optimization* 200. About **2,550 a month**, against 1,680 for the whole
  Meta-ads cluster this site was built around.
- `/social-media-automation`: only 150 a month, but a **traffic potential of 1,200**,
  the highest of anything scanned. The head term alone would not justify the page; the
  long tail around it does.

**Deliberately not built, because the demand is not there.** Do not add these because
they sound like services this business offers:

| Term | AU volume | Note |
| --- | --- | --- |
| growth systems | 20 | Sevenam's own positioning language. Nobody searches it. |
| content automation | 80 | Traffic potential 0. |
| content marketing automation | 60 | Traffic potential 10. |
| ai content agency | 30 | |
| social media ai tools | 30 | Difficulty 79. |
| ai growth agency | 0 | |
| brand visibility in ai | 0 | |
| organic social media agency | 60 | Measured 7 December. |
| organic social media marketing | 100 | Difficulty 3, but traffic potential 100. |
| organic social media | 150 | Difficulty 1, traffic potential 100. |

**Organic social is named, not built, decided 7 December.** Josh asked for it as
a service and the measurement puts it with content automation and training: the
"organic" phrasings total about 310 a month with traffic potential around 100,
and the terms with real volume are walled, `social media management` 1,700 at
difficulty 48 and `social media agency` 1,500 at 58. `social media scheduling`
is the one odd number, 150 a month with **traffic potential 4,000**, but the
intent is someone looking for a scheduling tool, which is not a visitor this
business can sell to. So it is named on the homepage card, in the AI work list
on `/services`, and in the lead of `/social-media-automation`, which keeps its
own `social media automation` target (150 a month, traffic potential 1,200).

The lesson that produced this table: `/ecommerce-facebook-ads-agency` was built as the
site's core positioning and the term is **20 searches a month**. Check volume before
writing a page, not after.

## Ahrefs difficulty is unreliable here. Check the SERP.

**Measured 3 December, five checks, five misses: every one understated the real
competition.** Difficulty is computed from the backlink profiles of the ranking pages,
so a SERP with a map pack, a jobs board, a Reddit thread or a few low-DR local pages
scores low even when the commercial positions are held by DR 90 brands. At DR 0.3 that
distinction is the whole game.

| Term | AU vol | Ahrefs difficulty | What is actually on the SERP |
| --- | --- | --- | --- |
| digital marketing agency | 6,700 | **1** | Google map pack, then Semrush DR 92, Sortlist DR 81, Reddit DR 95 |
| seo agency | 7,300 | **19** | Every organic result DR 52–92 (StudioHawk 61, Clutch 91, Semrush 92) |
| ai automation | 1,700 | **18** | Microsoft 96, AWS 96, Salesforce 92, Zapier 90, Make 90, and the intent is definitional |
| ai consultant | 1,000 | **0** | **Seek jobs DR 85 at position 2**: the dominant intent is job-seeking |
| tiktok shop australia | 1,100 | **0** | TikTok owns 2/3/6/9, but **DR 31 and DR 21 hold positions 8 and 10** |

**When Ahrefs has no SERP, use WebSearch instead.** Tested 6 December on
`ai consultant sydney`, where `serp-overview` returns nothing: a plain web search
returned the real result set: Clutch, the government AI directory, Twine, 13labs,
softwarehouse.au, sandlabs, flowtivity, and a wall of Seek/Indeed/Deloitte job ads
confirming the job-intent problem. Grade the domains it returns with
`batch-analysis` (DR, refdomains, org_traffic) and you have the same picture
`serp-overview` would have given. Caveat: WebSearch is US-based, so localisation can
differ from what an Australian actually sees.

**Run `serp-overview` before committing to any page.** Volume and difficulty pick the
candidates; the SERP decides. The question is not "what is the difficulty score" but
"is any domain near ours actually ranking, and is the intent commercial".

**Two pages were built on 3 December before this rule existed, and both are weaker
than they looked.** `/ai-automation` is competing with Microsoft and AWS on a
definitional query. `/ai-consultant` sits on a term where Seek's job listings take
position 2, so the 1,000 a month is not 1,000 buyers. Neither is worth deleting;
both are honest pages that will pick up long tail. Do not build more on that reasoning.

## The AI-services cluster, measured 3 December

**This is the biggest demand found for this site, and it is not AI search.** The
earlier scan treated "AI" as AI search only. Measured through the wider lens Josh
asked for, AI services, plus the gaps in standard services that AI closes, the
Australian numbers are:

| Term | AU volume | Difficulty | CPC | Traffic potential |
| --- | --- | --- | --- | --- |
| ai agents | 2,600 | **79** | $4.00 | 1,300 |
| **ai automation** | **1,700** | **18** | $4.00 | 450 |
| ai consultant | 1,000 | 0 | $4.50 | 500 |
| ai consulting | 700 | 1 | $6.00 | **40** |
| ai agency | 700 | 0 | $3.50 | **30** |
| ai marketing agency | 600 | 0 | $3.50 | 200 |
| ai workflow automation | 450 | 56 | $4.50 | 250 |
| ai automation agency | 450 | 46 | $5.00 | 80 |
| marketing automation agency | 350 | 0 | $0.30 | 200 |
| ai integration services | 150 | | **$9.00** | |

The block at difficulty 0–18 is about **5,050 a month**, against **1,680 for the whole
Meta-ads cluster this site was built around** and 2,550 for AI search. That is the
case for the positioning change, and it is measured rather than argued.

**Read the traffic-potential column before building anything from this table.**
`ai agency` (700) and `ai consulting` (700) have traffic potential of **30 and 40**:
high head volume with nothing behind it, so ranking first earns the head term and
almost nothing else. Those belong inside a hub, not as their own pages. `ai agents` is
the largest term here and **difficulty 79**, which is not winnable at DR 0.3; it is a
page for after the disavow moves the needle, not a bet to take now.

### The `ai consult*` cluster is the biggest thing on this site

Pulled 3 December from matching terms. The top 30 alone total about **8,900 a month**,
which is larger than everything previously measured for this site put together:

| Term | AU volume | Difficulty |
| --- | --- | --- |
| ai consultant | 1,000 | 0 |
| ai consulting | 700 | 1 |
| ai consulting services | 700 | 19 |
| ai consulting firms sydney | 600 | |
| ai consulting australia | 450 | |
| ai consultant brisbane | 400 | 15 |
| ai consulting firms brisbane | 400 | |
| ai strategy consulting | 400 | 0 |
| ai consultant sydney | 350 | |
| ai consulting melbourne | 300 | |

`/ai-consultant` covers the head: *ai consultant*, *ai consulting*, *ai consulting
services* and *ai strategy consulting*, about 2,800 between them. **The city terms
underneath are roughly 3,500 a month and are not covered**: *ai consulting firms
sydney* 600, *ai consulting australia* 450, *ai consultant brisbane* 400, *ai
consulting firms brisbane* 400, *ai consultant sydney* 350, *ai consulting melbourne*
300, *ai consulting sydney* 250, *ai consulting brisbane* 200, and more. That is the
next build and it maps onto the `digital-marketing-agency-<city>` pattern already in
`cities.js`. **Write them to real differences or do not write them**: the six market
pages carry that warning for the same reason, and a city page that is the head page
with a suburb swapped in is thin content that reads like it.

**Most of that city cluster does not survive a SERP check, tested 6 December.**
`serp-overview` returns **nothing at all** for `ai consulting firms sydney` (600),
`ai consultant sydney` (350), `ai consultant melbourne` (150) and
`tiktok ads agency melbourne` (150). A control on `ai consultant brisbane` returned a
full SERP, so the tool works: Ahrefs simply has **no observation of those SERPs**,
which makes those volumes modelled rather than measured. **Do not build on them.**

**A missing Ahrefs SERP means the volume is unverified, not that the demand is
absent: corrected 6 December.** The rule above was read as "no demand" for
`ai agency australia` (350) and `ai consultant australia` (150), and that was wrong.
A WebSearch check returns a full, commercial SERP for `ai agency australia`, held
**almost entirely by directories**: Clutch `/au/consulting/ai/strategy` (twice,
including page 2), the **National AI Centre AI Directory** (twice), Semrush Agency
Partners `/list/ai-optimization/australia` (twice), DesignRush (twice), Digital
Agency Network, CSIRO's AI capabilities directory, plus vendor listicles from
aisuperior and SmartOSC. There is barely an agency's own homepage on it. So the
correct conclusion on those terms is neither "no demand" nor "write a page": it is
**get listed**, which is the same answer the US AI-SEO listicles and
`ecommerce agency australia` gave. When `serp-overview` comes back empty, run
WebSearch before concluding anything about demand.

Search Console agrees the demand is real and we are simply invisible: across the
AI terms, `ai advertising agency` has 48 impressions at position **64.7**,
`ai ads agency` 7 at 46.7, `ai agency` 2 at 75.5, and `try ai marketing platform`
14 at position **15.9**, about 80 impressions, nothing ranked better than 35th.

**The Brisbane SERP is the single most encouraging thing found in this account.**
`ttsolutions.com.au` at **DR 0 ranks position 5**; DR 7 holds 9 and DR 21 holds 10.
Every national term checked was walled off by DR 50–96. **City-level AI consulting is
the only SERP where a domain this size places at all.** Note the ceiling though: those
top-ten pages earn 3–11 visits a month, and Seek's job listings still take position 4,
so the job-intent contamination persists locally.

**`/ai-consultant-sydney` is one test, not the start of a city set.** Sydney was picked
because Sevenam is actually here, which is the only thing that stops a city page being
the head page with a suburb swapped in. If it places, build the others. If it does not,
one page was spent instead of ten. **Do not add Melbourne, Brisbane or Perth before
that question is answered.**

**`/ai-consultant` is written as a boundary, deliberately.** *AI consultant* is
dominated by enterprise transformation, governance and ML-engineering firms. The page
says plainly what Sevenam does not do: governance and compliance frameworks, ML
engineering, transformation programmes, data platforms, because claiming that scope
is untrue and loses the lead at the first call anyway. Do not "strengthen" the page by
softening that section; it is the differentiator, not a disclaimer.

`/ai-automation` was built on this data: 1,700 a month at difficulty 18, more than
twice `ai search optimisation`, and the adjacent terms above are handled from
`/services` rather than given thin pages of their own. `/ai-marketing-agency` already
existed and already holds a 600-a-month term at difficulty 0: it is a real asset, not
a leftover.

## What actually gets impressions, measured 3 December

Search Console, `sc-domain:sevenam.com.au`, 4 September to 1 December 2026:
**2,435 impressions, 9 clicks, average position 37.5.** Almost nothing is visible.

| Page | Impressions | Position | Clicks |
| --- | --- | --- | --- |
| `/gst-on-facebook-advertising` | 537 | **9.3** | 2 |
| `/facebook-ads-brisbane` | 160 | 64.5 | 0 |
| `/` | 148 | 9.1 | 6 |
| `/ecommerce-facebook-ads-agency` | 127 | 16.4 | 0 |
| `/facebook-ads-consultant` | 105 | 46.2 | 0 |
| `/email-marketing-agency` | 97 | 76.4 | 0 |
| `/ai-marketing-agency` | 88 | 54.0 | 0 |
| `/agency-fee` | 74 | 54.8 | 0 |

**Do not "improve the top page".** `/gst-on-facebook-advertising` is 22% of all
impressions and the only page genuinely on page one, and it is a trap. The entire
GST cluster is about **110 searches a month** (*is there gst on facebook advertising*
30, *facebook ads gst* 20, *gst on facebook ads* 20, *google ads gst* 20, the rest
under 10), and the intent is a tax answer, not hiring anyone. It ranks because the
competition is a handful of accounting blogs, not because the page is winning
anything worth winning. The CPC is wildly high (*is there gst on facebook advertising*
is $30.00) because bookkeepers bid on it; that is not our buyer. Leave the page alone.
It is doing its job.

**Search Console cannot tell you which queries hit a given page.** A page-filtered
query breakdown returns one or two rows because Google omits anonymised and long-tail
rows from per-page tables: the API wrapper flags this with a `_note`. Ahrefs cannot
fill the gap either: `site-explorer-organic-keywords` returns **zero** rows for this
domain, which is what DR 0.3 looks like from the outside. Take totals from a call with
no dimensions; treat per-page query rows as shares only.

**The page worth deepening was `/ai-marketing-agency`**, not the top one: 88
impressions at position 54 on a term worth 600 a month at difficulty 0, which is the
head term for the whole AI positioning. Three things were wrong with it on 3 December
and are now fixed: the `h1` was *"Why are you still buying ads like it's 2019?"*, which
does not contain the term the page ranks for; the lead framed the business as ads-only;
and the page linked to **28 internal pages, none of them an AI page**: every link fed
the Meta ads cluster, so the site's AI head term passed all its internal equity to
advertising. It now carries a "The AI work" pill group to `/ai-automation`,
`/ai-consultant`, `/ai-search-optimisation`, `/marketing-automation`,
`/social-media-automation` and `/services`.

**At average position 37.5, on-page work has a low ceiling.** Nothing here beats the
disavow taking. Check internal links before writing new copy: several pages predate
the positioning change and still route everything to advertising.

## TikTok Shop Australia, built 3 December

**The largest demand measured for this site.** `tiktok shop` is **7,700 a month** in
Australia at difficulty 25, four times the entire Meta-ads cluster, and
`tiktok shop australia` is **1,100 a month at difficulty 0** with traffic potential
1,300. `tiktok ads agency` is only 300 a month but carries traffic potential **2,100**
at difficulty 0, which is the next page in this cluster.

**This is not a pre-launch bet and does not break the check-volume-first rule.** Both
figures predate the announcement: Australians were already searching for a product
that does not exist here. The only speculative part is when the demand converts to
buyers.

**The facts, as at 3 December 2026. Check these before editing the page:**

- Announced **1 December 2026**, during an eighteen-hour livestream with local creators.
- The window is the **first half of 2027**. **Not Q1.** One outlet wrote Q1 and conflicts
  with all the rest; the page says first half deliberately and must not be "corrected".
- **No exact date, no seller eligibility rules and no fee structure** have been published.
  The page says so, and that is the point of publishing before launch: everyone else
  will guess, and guessing is what dates a page.

**The page is written to own the availability question, not just the head term.**
Measured 3 December, the "is it here yet" cluster is about **1,690 a month on its own,
almost all at difficulty 0**, on top of `tiktok shop australia` at 1,100:
*is tiktok shop available in australia* 500, *does australia have tiktok shop* 200,
*is tiktok shop in australia* 150, *when is tiktok shop coming to australia* 150,
*tiktok shop australia launch date* 100, *tiktok shop aus* 80, *how to access tiktok
shop in australia* 70, *why is there no tiktok shop in australia* 40. The lead answers
with the word **"No"** and the FAQ carries those phrasings verbatim, because that is
what wins a featured snippet and what an assistant lifts. **Do not rewrite the lead
into something more elegant that stops answering the question in its first word.**

**This page has an expiry risk the others do not.** When TikTok confirms the date, the
eligibility criteria or the commission rates, the page is wrong until it is updated. That
is the cost of being early. Put it on the list to re-check when the launch lands.

The US experience is claimed **without figures and without naming a client**, which is
the standing rule: case studies are SRW, knest.ai and Online Model Academy only, and
never a client's revenue. Do not "strengthen" the page by adding numbers to it.

## Going global, and who the competitors actually are (6 December)

Josh asked whether the positioning should be "an AI digital agency and consultancy",
and who the major players are, without restricting to Australia. US volumes:

| Term | US | Global | Difficulty | CPC | Traffic potential |
| --- | --- | --- | --- | --- | --- |
| ai consulting | 8,400 | 17,000 | 39 | $5.00 | **5,500** |
| generative engine optimization | 7,100 | 26,000 | 71 | $10.00 | 1,100 |
| **ai seo agency** | **4,100** | 11,000 | **22** | **$9.00** | **2,800** |
| ai marketing agency | 3,500 | 9,100 | 24 | $6.00 | 400 |
| ai automation agency | 3,300 | 10,000 | 18 | $3.50 | 300 |
| ai agency | 2,700 | 12,000 | 56 | $6.00 | 500 |
| ai consultancy | 1,000 | 4,600 | 32 | **$11.00** | 2,000 |
| **ai digital agency** | **200** | 700 | 24 | $11.00 | 1,200 |

**"AI digital agency" is not a term: 200 a month.** Do not build the positioning on
that phrase. `ai consultancy` is 1,000 and `ai consulting` 8,400, so "consultancy" is
the half of Josh's phrase that has demand.

**`ai automation agency` is the wrong intent despite 3,300 a month.** The SERP is
Reddit, YouTube, Quora, Instagram, LinkedIn and Skool: people asking *how to start*
an AI automation agency, not how to hire one. Same contamination as `ai consultant`
(Seek job ads) and `ai automation` (definitional). One exception worth noting:
`theaiautomationagency.ai` ranks position 2 at **DR 4** with 818 traffic, on an
exact-match domain.

**`ai seo agency` is the best commercial term found anywhere in this account**:
4,100 US, difficulty 22, $9 CPC, traffic potential 2,800, and the intent is genuinely
"hire someone". `/ai-search-optimisation` already sits on the Australian half of it.

**The competitors split into three groups, and only one of them competes for clients.**

- **Gatekeepers: the listicles.** `yesoptimist.com` DR 61 (2,982 traffic),
  `firstpagesage.com` DR 82, `spicymargarita.co` DR 55, `percepture.com` DR 42,
  `goodish.agency` DR 36. Half the `ai seo agency` SERP is "best AI SEO agencies"
  round-ups. **These are a distribution channel, not rivals**: being listed in them
  is far more achievable than outranking them, and each is a link.
- **Big US agencies.** Thrive DR 80, Coalition Technologies DR 74, Level Agency,
  OuterBox. Full-service, large teams, nothing to be gained by meeting them head on.
- **Specialists.** `dejan.ai` DR 72 is the closest genuine analogue and is Australian.
  Worth studying rather than ignoring.

**Going global is not obviously right at DR 0.3.** The Australian SERPs that a tiny
domain can place in: `ai consultant brisbane` where a DR 0 page holds position 5:
have no US equivalent found so far; the US terms are DR 55–95 throughout. The small
market is an advantage while authority is the constraint. Revisit after the disavow.

## Which market, measured 6 December: Singapore and the UK beat Australia

`ai seo agency` by country, with the lowest Domain Rating actually holding a top-ten
position in each:

| Market | Volume | Lowest DR in the top 10 | Read |
| --- | --- | --- | --- |
| US | 4,100 | DR 42 at position 9 | **walled**: Thrive 80, Coalition 74, Reddit 95 |
| **GB** | **2,100** | **DR 0 at position 2** | open: `aiseoagency.uk`, 483 traffic |
| **SG** | **700** | **DR 8 at position 1** | **wide open**: DR 19 at 4, DR 27 at 6 and 8 |
| AU | 700 | city-level only | open at `ai consultant brisbane` (DR 0 at 5) |
| IN | 700 | not checked | |
| CA | 450 | not checked | |
| MY | 400 | not checked | |
| **NZ** | **250** | **DR 9 at position 10** | open: DR 19 at 4 |

**Singapore matches Australia on volume and is the most open SERP found anywhere in
this account**, and `/performance-marketing-agency-singapore` and
`/marketing-automation-singapore` already exist. The UK is three times Australia and
also open. **The US is the one market to stay out of for now.**

**Exact-match domains are doing the work in the open markets.** `aiseoagency.uk` (DR 0)
and `aiseoagency.sg` (DR 8) hold positions 2 and 1. That is a real observation, not a
recommendation: note it before concluding that content alone earned those positions.

### International brands coming to Australia

Josh's angle, and the demand is real but not where the words suggest. **Market-entry
phrasings are zero**: `market entry australia` 0, `entering the australian market` 0,
`australia market entry strategy` 0, `expand to australia` 40. Do not write those pages.

**The inbound buyer searches "<service> agency australia" instead, and a large share of
that volume is foreign:**

| Term | AU | US | NZ | GB | SG |
| --- | --- | --- | --- | --- | --- |
| digital marketing agency australia | 1,800 | **300** | 150 | 100 | 50 |
| **ecommerce agency australia** | **30** | **70** | **80** | **40** | |

`ecommerce agency australia` is searched **more from outside Australia than inside it**
: roughly 80% foreign. About 600 a month reaches `digital marketing agency australia`
from overseas. That is a genuinely qualified audience: a US brand hiring an Australian
agency is a larger client than a local SME.

**But those SERPs are not winnable yet.** `ecommerce agency australia` runs DR 40 at
position 1, then Semrush 92, Pattern 74, DigitalAgencyNetwork 76, Sortlist 81. **The way
in is the directories themselves, not outranking them**, which is the same conclusion
as the AI-SEO listicles and the government AI directory. In every market checked, the
path for a DR 0.3 domain is being listed where the rankings already are.

## Why Domain Rating is 0.3, and the disavow

**Do not re-diagnose this from scratch.** `sevenam.com.au` has 417 referring domains
and a Domain Rating of 0.3, which looks contradictory until you look at what the links
are. Two unrelated things are in that profile.

**The domain had a previous life.** Links from Airbnb across ten country domains,
Untappd, WorldNomads and TrueLocal, anchored `seven:am`, dating 2013–2018. It was a
café or bar before it was this. Those links are topically irrelevant to what the site
sells now, so they pass nothing, but they are **not harmful and must not be
disavowed**. Ahrefs does not flag them as spam and neither should we.

**250 domains link-blasted the site between 17 and 28 September 2026**, about a month
after launch. Almost all `.shop` (194), `.xyz` (29) or `.store` (25) on generated names
: *rankzira, seoqano, indexvora, crawlviro*: Domain Rating 0, one link each. Every
anchor is flagged `is_spam` by Ahrefs and they read like vendor copy: *"sevenam.com.au
delivers penalty-safe API integrations and scalable scholarship links…"* (91 domains),
*"Guest posting from SEO Express means 350 editorial sites with DR 60+…"* (61 domains).

That is why nothing ranks. Not thin content, not the snippets. To Google the domain
looks like a site buying links, so its authority is discounted to nothing.

**A disavow covering those 250 domains was uploaded on 1 December 2026 and uploaded
again on 3 December**, against the URL-prefix property, after the Domain property was
refused a second time. **Treat 3 December as the start of the recrawl clock.** Two
things to know if it ever needs redoing:

- **The disavow tool refuses Domain properties.** The Search Console property is
  `sc-domain:sevenam.com.au`, and the tool answers "Domain properties are not supported
  at this time". A **URL-prefix** property for `https://sevenam.com.au/` had to be added
  and verified first; verification is immediate because the domain is already verified
  by DNS. Upload against that property.
- **The URL-prefix property is already verified and needs no file.** The Search
  Console API lists `https://sevenam.com.au/` as `siteOwner` / `URL_PREFIX`: ownership
  propagates from the DNS-verified Domain property, so there is nothing to upload. In
  the disavow property picker the Domain property displays as bare `sevenam.com.au`
  and the URL-prefix one as `https://sevenam.com.au/`; picking the bare one is what
  produces the "not supported" message. **Never verify this site by HTML file.**
  `cleanUrls: true` in `vercel.json` 308-redirects every `.html` URL (`/about.html`
  → `/about`), so Google fetches the verification file and gets a redirect. Use the
  DNS or HTML-tag method if it is ever needed.
- **Google replaces the file on each upload, it does not merge.** A first attempt went
  up with only 99 domains because the Ahrefs query had been capped at 100 rows and
  filtered by date; the complete set comes from filtering backlinks on `is_spam` with
  `aggregation: 1_per_domain`, which returned 250 of a 300 limit: under the cap, so
  complete. Check the returned row count against the limit before trusting a pull.

Disavowing **removes a handicap, it does not add authority**, and it does not move the
ceiling: the whole Australian market for every term worth having is about 3,900 searches
a month. Recovery is a recrawl cycle: weeks to a couple of months. The thing to watch
is Domain Rating and referring domains, not rankings, which lag further behind. If DR
lifts, the 85 pages already built start being judged on merit. If it does not move at
all, the problem is deeper than the blast and the domain's history becomes a fair
question.

## Backlinks: what the numbers actually say, measured 6 December

**There are no broken backlinks to reclaim.** `site-explorer-broken-backlinks` returns
**zero**. The legacy redirects already in `vercel.json` (`/sevenam.htm`,
`/index.dc.html`, `/cgi-sys/*`, `/blog/*`) appear to have captured the café-era URLs
already, so that opportunity is spent. Do not go looking for it again.

**This comparison is the clearest proof that the problem is link quality, not volume:**

| Domain | DR | Referring domains | Organic traffic |
| --- | --- | --- | --- |
| softwarehouse.au | 37 | 557 | 511 |
| **sandlabs.com.au** | **25** | **418** | 270 |
| 13labs.au | 28 | 152 | 402 |
| ttsolutions.com.au | 11 | 629 | 33 |
| **sevenam.com.au** | **0.3** | **411** | **0** |

`sandlabs.com.au` has **essentially the same number of referring domains as we do**
: 418 against 411, and **DR 25 against 0.3**. `13labs.au` reaches DR 28 on only 152
domains. Volume is not the gap. 250 of our 411 are the September spam blast and most
of the rest are café-era. **Chasing more links is the wrong instinct; a handful of
real ones is the whole job.**

**The highest-value single link available is free.** The **National AI Centre's AI
Directory** at `aidirectory.industry.gov.au` is **DR 85**. It needs an ABN and an
organisation that supports AI adoption, deployment or development in Australia, which
Sevenam plainly does. Listing is reviewed, not automatic, and they may edit the copy.
A DR 85 `.gov.au` link is worth more than every page built this week.

**Checked 7 December: Sevenam is not listed** (`/organisation/sevenam` and
`/organisation/sevenam-pty-ltd` both 404), and the directory is real: 103 pages of
organisations. **The nomination URL recorded here before was `/organisation-nomination`
and it now 404s.** The directory's own `/contact` 308-redirects to
`https://www.ai.gov.au/about/connect-us`, so that is where the route moved.

**`www.ai.gov.au` cannot be reached from this container**, even with the host on the
environment allowlist: curl gets an empty reply, HTTP/1.1 and a browser user agent make
no difference, and headless Chromium gets `502 upstream request failed` from the egress
proxy. A subagent's own fetch tool could not resolve it either. So the form has to be
opened by hand: do not burn another approval adding hosts for this.

Then, in order: **Clutch** (DR 91) and **Twine** (DR 74) both rank on terms we cannot
win, so a listing captures a little of that traffic as well as the link.

## Design

`DESIGN.md` is the playbook: the type scale with its paired leading and tracking,
the surface stack, radii by element size, the component specs and the do/don't
list. Read it before designing anything, and if you genuinely need a value that
is not on the scale, add it there in the same commit.

`tools/check-design.js` runs inside `check.js` and reports drift against it:
off-scale sizes, clamp ramps, tracking, radii, off-palette colour and blurred
shadows. It **fails the build**. The backlog that once made it advisory, 30 clamp ramps,
20 font sizes, three off-palette greys, is cleared, so anything it reports now
is new drift. If you need a value it rejects, add it to `DESIGN.md` and to
`check-design.js` in the same commit, or you are back to twenty font sizes.

## Design tokens

Twelve values, listed with their measured contrast in `DESIGN.md`.

Ink `#0A0A0A` · Ink raised `#161613` · Hairline dark `#232320` · Volt `#D8FF00` ·
Volt hover `#CCFF00` · Paper `#F7F7F5` · Hairline light `#E3E3DD` · Body on ink
`#C9C9C2` · Muted on ink `#B5B5AD` · Body on paper `#55554F`.

Ink soft `#373732` · Muted on paper `#6B6B63` · Faint on paper `#8A8A82`.

`#9A9A92` (2.64:1) and `#8A8A82` (3.24:1) both fail AA as body text on paper:
`#8A8A82` is legal there only at 24px, or 19px at weight 600+. Single typeface: Inter Tight.
All animation must be disabled under `prefers-reduced-motion: reduce`.

## `tools/check-contrast.js`

Loads every page in Chromium at 1280 and 390 and measures **each text run
against the background actually painted behind it**. Run it after touching
colour, a ground, or anything in `theme.js`; it has its own CI job because it
needs Playwright and `check.js` must stay dependency-free.

It exists because `check-design.js` structurally cannot see this class of bug:
that tool reads the markup against `DESIGN.md`, so a colour that is legal on
the surface it was written for passes even when the cascade puts it on the
opposite one. Three shipped in one afternoon and none was caught by eye:
the page stylesheet's `a { color:#0A0A0A }` rendered 110 pills and 14
autolinked terms at **1:1** inside ink sections, a closing CTA button shipped
paper-on-volt at **1.07:1**, and three `AUDIT_LINE` copies were muted-on-ink
over paper at 1.92:1. The theme now resolves a link with no colour of its own
to `inherit`, and makes a volt fill decide its own text colour.

## What `tools/check.js` cannot see

It has no browser, so these still need looking at after changing `site.js`. Chromium and
Playwright are installed: drive them rather than guessing (launch with
`--no-proxy-server` and serve over `127.0.0.1`, or Chromium tries to proxy localhost):

- the hero clock running 06:57 → 07:00, the approve sequence completing, and the whole
  sequence **looping**: it restores from a snapshot between cycles, and restoring
  `textContent` on a container like `[data-approve-card]` or a `[data-act]` row wipes
  its children, which is exactly the bug that shipped once already
- the FAQ accordion opening and closing
- the fee calculator recalculating and switching between percentage and retainer
- the short form refusing to submit without a valid email, keeping focus in the
  field being typed in, and posting `email`, `website`, `spend` and `want`: the
  endpoint reads `website`, so a field named `site` is dropped in silence
- the Ad Library search on `/meta-ad-library` building a link that carries both
  `country` and `active_status=active`

## Lead capture

A finished application POSTs to `/api/lead` (`api/lead.js`), form-encoded on purpose:
that keeps it a "simple" CORS request, so the browser skips a preflight. The function
validates, drops honeypot submissions, `console.log`s the lead so it survives in the
Vercel runtime logs whatever happens next, then delivers by the first route configured:

| Variable | Effect |
| --- | --- |
| `RESEND_API_KEY` | Emails the lead via Resend. `reply_to` is the applicant. |
| `LEAD_TO` | Who it goes to. **Required** alongside the key: there is no default, because this repository is public and a default would be an address on display. |
| `LEAD_WEBHOOK` | POSTs the lead as JSON instead. |
| `LEAD_FROM` | Sender. Falls back to Resend's shared `onboarding@resend.dev` when unset: **set it**, see below. |

**`sevenam.com.au`'s sending records are verified in Resend** (DKIM, both SPF records
and the SPF CNAME), checked 1 December 2026. The domain reads `partially_verified`
only because the receiving MX and the `insights` tracking CNAME are still pending, and
neither of those has anything to do with sending. So mail *can* go out from an
`@sevenam.com.au` address today, and `LEAD_FROM` should be set to one. Leaving it unset
is what pins the function to the shared `onboarding@resend.dev` sender, which delivers
to nobody but the Resend account owner: the trap below.

Note also that Open and Click Tracking are **on** for this domain while the `insights`
tracking CNAME is unverified. Resend rewrites links through that subdomain, so for
transactional lead mail it is worth turning both off rather than shipping rewritten
links through a host that does not resolve yet.

**These live in the Vercel project, never in the repo.** With none of them set the
function returns 503 rather than claiming success.

**Vercel only exposes an environment variable to deployments built after it was
added.** Setting a key changes nothing until the next deploy, so after adding one,
push something or redeploy, then confirm with a real POST rather than assuming.

Only a 200 counts as delivered. On 503 or 502 the result screen says plainly that it
did not go through and opens the `mailto:` in `LEAD_EMAIL` with the answers already
written out. That address is the failure path only; nothing on the page invites it.

A completed `/apply` and a `/pricing-call` request also send the submitter an
automated acknowledgement. It is gated on `LEAD_FROM`: from Resend's shared
`onboarding@resend.dev` sender, mail to anyone but the account owner is not
delivered, so without a verified domain the function skips it and logs why. It is
deliberately **not** sent for a partial capture or an abandonment: those are
internal signals, and someone still mid-quiz has submitted nothing. It carries
**no booking link**; Josh qualifies first and sends a time himself. And it echoes
**nothing the submitter typed**: the function will mail any address posted to
it, so reflected content would make it a way to deliver attacker-chosen text to a
third party over our domain. Keep the body fixed.

**No email address appears anywhere on the site or in `site.js`, on purpose.**
`hello@sevenam.com.au` never had an MX record, the domain has no mail server, so it
always bounced, and rather than stand up a mailbox, contact routes through `/apply`
only. The footer Contact column links there, and the Organization schema has no
`email` property. Do not reintroduce an address without a mailbox behind it.

The function knows where a lead goes; the browser does not, and must not. A failed
POST shows "Try again" and leaves the answers on screen: there is no `mailto:`
fallback, because handing the applicant back to their own mail client is the drop-off
this whole thing was built to remove.

### Checking that it actually delivers

```bash
node tools/probe-lead.js
```

Posts a real submission to the live endpoint and exits 0 only if it was delivered.
`.github/workflows/lead-health.yml` runs it every Monday night UTC; a failing
scheduled workflow emails the repository owner, and that is the alarm. It needs no
secrets: the probe only posts to the public endpoint and reads the status code.

It is **not** on `push`, deliberately: it sends a real test enquiry every time it
runs, so on push it would put one in the inbox on every deploy. The probe address is
`health-probe@sevenam.com.au`, and the `@sevenam.com.au` part is load-bearing: that
domain has no MX record, so the acknowledgement the function sends to the applicant
bounces and no third party ever receives anything. Do not point it at a real mailbox.

**This is here because the form was dead and nothing said so.** On 17 November 2026
`/api/lead` was returning 502 to anyone who submitted: `RESEND_API_KEY` was set but
rejected by Resend with "API key is invalid". The page showed "Try again", the failure
was logged only server-side, and Vercel's Hobby plan keeps runtime logs for an hour,
so there was no record to find later. At ~27 impressions a day it could have sat like
that indefinitely. The status code is the thing to trust: the function returns 200
only once a lead has genuinely been handed to Resend or to the webhook.

Two causes worth knowing before diagnosing a 502, because both have happened:
an invalid `RESEND_API_KEY` (regenerate, set in Vercel, **redeploy**: a variable only
reaches deployments built after it was set), and Resend refusing the recipient, since
the shared `onboarding@resend.dev` sender used when `LEAD_FROM` is unset only delivers
to the Resend account owner's own address. The real message is never in the response
body, the client is the public, so read it with `get_runtime_errors` for route
`/api/lead`, or in the function logs.


## `ai automation agency australia` is the most open SERP in this account (6 December)

Measured 6 December: **500 a month at difficulty 26**, and **nothing on the SERP sits
above DR 39**.

| Pos | Domain | DR | Backlinks | Traffic |
| --- | --- | --- | --- | --- |
| 1 | aiautomationagency.com.au | 24 | 1,390 | 136 |
| 3 | aivy.com.au | 27 | 346 | 72 |
| 4 | ailabaustralia.com | 32 | 1,362 | 12 |
| 7 | hyphn.com.au | **12** | **0** | 6 |
| 8 | lightningventures.com.au | **16** | **1** | |
| 9 | authenticai.com.au | 39 | **0** | |
| 10 | braive.com.au | **3** | **1** | |

DR 3 with one backlink holds position 10 and DR 12 with none holds position 7. That is
**more open than the Brisbane AI-consulting SERP**, which was the previous best found.
Three of the ranking URLs are themselves listicles: team400.ai (DR 55),
codecurators.com.au (**DR 0**) and edisonai.au (DR 4), so the round-up format places
here even though the AU round-up *terms* have no volume.

**`/ai-automation` was retargeted onto it** rather than given a new page: title, meta
description, eyebrow and `h1` now carry the agency term, and the `h1` is
`AI Automation Agency, Australia`. The page still covers `ai automation` (1,700), but
that term is definitional and walled by Microsoft, AWS and Zapier, so it was never the
winnable half. The lesson applied here is `/ai-marketing-agency`'s: it sat at position
54 on a 600-a-month term with an `h1` that did not contain the words it ranked for.

**Two FAQs were lifted verbatim from the SERP's People Also Ask block**: "What does an
AI automation agency do?" and a working-across-Australia question. PAA phrasing is what
wins a snippet and what an assistant lifts; it is the same tactic as the TikTok Shop
availability cluster. The other two PAA questions on that SERP, if ever wanted, are
"What are some AI automation agencies?" and "What are the top 10 AI companies in
Australia?".

## Do not build a directory of our own. Get listed in theirs.

Asked and answered 6 December. **Australian demand for the round-up format is zero**:
`best ai agency australia` **0**, `top ai agencies australia` **0**, `best ai agencies`
**0** (AU), `ai agency directory` **0**, `best ai consulting firms australia` **0**,
`best digital marketing agencies australia` 20, `top marketing agencies australia` 90.
Nobody here searches "best X", and **a page cannot create that demand**: the
TikTok Shop page works because 1,100 a month already existed before supply did, which
is the opposite case.

**The US round-up terms are real, and they are the one open US doorway found.** The
6 December reading that the US is walled came from *service*-term SERPs at DR 42–95;
the round-up SERPs are not walled:

| Term | US vol | Difficulty | CPC | Traffic potential |
| --- | --- | --- | --- | --- |
| **best ai seo agencies** | **900** | **0** | **$19** | |
| top ai consulting firms | 500 | 12 | $7 | **3,700** |
| best ai consulting firms | 400 | 8 | $5 | **4,100** |
| best ai marketing agencies | 80 | 0 | | |

On `best ai seo agencies`, **searchforgedigital.com holds position 10 at DR 3 with zero
backlinks**; usamaskhan.com holds 3 at DR 20 with five; qoulomb.com holds 5 at DR 34
with one. 4,100 is the largest traffic-potential figure measured anywhere in this
account. **And the format is already vendors ranking their own category**: ziptie.ai
(an SEO tool) ranks AI SEO agencies and even anchors a `#how-we-ranked` section;
leewayhertz (DR 72) and brainpool.ai rank AI consulting firms. Google ranks all of them.

**If one is ever built, three rules.** Do not rank ourselves first: the pages that
work either exclude themselves or sit mid-list, and a buyer who finds us at #1 on our
own list discounts the page and the brand with it. Publish the criteria, because the
criteria are the page's credibility; the honest axes are ones already written into this
site and checkable on a competitor's own pricing page: fixed fee rather than a
percentage of spend, a human approving before anything changes, the client owning the
Business Manager, ad account and pixel, and creative in market weekly. And know that
**it is a traffic play only**: a directory we own, linking out, passes equity to the
competitors listed and earns us none, which is the opposite of the problem we have.

**The listing campaign outranks all of it.** `sandlabs.com.au` reaches DR 25 on 418
referring domains while we sit at DR 0.3 on 411. The slots on the terms a buyer
actually uses are held by Clutch (DR 91), the National AI Centre AI Directory (DR 85),
Semrush Agency Partners (DR 92), DesignRush, Digital Agency Network, CSIRO and Twine
(DR 74). Joining those costs a form each. See `DIRECTORIES.md`.

## Open items

Everything known to be outstanding, as of 1 December 2026. **Josh** means it needs an
account or a DNS record only he can change; **either** means ask and it can be done
from a session. Delete a line when it is done rather than letting this rot.

| What | Where | Who |
| --- | --- | --- |
| Forge receiving MX not added | DNS provider: `receive-apne1.forge.rmta.net`, priority 10, at the root | Josh |
| Click and Open Tracking still on | Resend › Domains › sevenam.com.au: turn both off | Josh |
| Confirm what `LEAD_TO` points at | Vercel › Settings › Environment Variables | Josh |
| Check whether the disavow took | pull Domain Rating, referring domains and Search Console together, from about 1 January 2027 (uploaded 3 Dec) | either |
| Nominate for the National AI Centre AI Directory | `www.ai.gov.au/about/connect-us` (the old `/organisation-nomination` 404s): DR 85 `.gov.au`, needs the ABN, reviewed not automatic. Draft copy written 7 Dec, in the session log | Josh |
| Sending key rotation | due about 1 March 2027; CI raises it, then update `KEY_ISSUED` in `tools/key-age.js` | either |

**Forge** was enabled on the domain on 1 December. Its CNAME verified; the receiving MX
is the pending half. Sending works either way, so this is not urgent, but the domain
reads `partially_verified` until it lands, which is easy to misread as a sending fault.

**Click and Open Tracking** matter more than they look. They are on while the `insights`
tracking CNAME is unverified, so Resend rewrites every link in outgoing mail through a
host that does not resolve. The lead notification carries the applicant's website URL,
which is exactly the link that gets mangled. Transactional mail does not need tracking.

**Distribution was decided on 3 December: purely SEO, to get to scale.** No paid
search, no paid social for ourselves, no founder-time outbound. That makes demand the
only constraint that matters, so every new page has to clear the volume bar before it
is written, and the AI-services cluster below is where the volume now is.
