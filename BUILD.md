# Build list

Written 7 December 2026, from terms measured and SERP-checked this week. Supersedes
nothing in `CLAUDE.md` — it is the queue, not the rules.

**The rule that governs every line below.** Volume and difficulty pick candidates; the
SERP decides. Ahrefs difficulty has now understated real competition **seven times out
of seven** on this account, because it is computed from backlink profiles and a SERP
with a map pack, a jobs board, a Reddit thread or thin local pages scores low while the
commercial positions are held by DR 50–95 brands. At DR 0.3 that distinction is the
whole game. **Nothing moves from Tier 2 to Tier 1 without a `serp-overview`**, and when
that returns empty, run WebSearch before concluding anything.

---

## Tier 1 — verified winnable, build these

Each has a SERP check on record showing a domain near ours actually placing.

| Build | Term | AU vol | CPC | Evidence |
| --- | --- | --- | --- | --- |
| ~~`/ai-automation` retarget~~ **done** | ai automation agency australia | 500 | $4 | DR 3 at #10, DR 12 at #7, nothing above DR 39 |
| **`/adwords-agency`** | adwords agency | **1,600** | **$14** | **blissagency.com.au DR 3 holds #5** with 484 traffic |
| **`/google-ads-consultant`** | google ads consultant | 900 (TP **900**) | $6 | **unjumble DR 9 at #4, umped DR 17 at #3** |
| `/best-ai-seo-agencies` (US) | best ai seo agencies | 900 US | **$19** | searchforgedigital **DR 3 at #10 with zero backlinks** |

**`adwords-agency` and `google-ads-consultant` are the two best builds available.**
`adwords agency` is the legacy term, which is why it is softer than `google ads agency`
(4,300, **DR 35 floor — walled**) while carrying a $14 CPC. `google ads consultant` has
Google's own support pages at #2 and #10 and Upwork at #7, so three slots are
institutional and the rest are small domains.

**Two implementation notes, both load-bearing.**

1. Google Ads pages are advertising pages, so they keep the original `SUPPORT`. But
   `OWNERSHIP` names the **Business Manager, ad account and pixel** — Meta assets. A
   search page needs its own variant naming the Google Ads account, conversion tracking
   and the tag. Add `OWNERSHIP_SEARCH` to `services.js` alongside `OWNERSHIP_BROAD` and
   put the new slugs in the explicit list, or they ship describing the wrong assets.
2. The nav is at 939/940px for **seven links plus the button**. Adding a nav item means
   re-measuring all three coupled numbers with **JavaScript disabled**. Prefer putting
   paid search inside `/services` and `/paid-ads` over adding a nav tab.

---

## Tier 2 — verify, then build

Real volume, no SERP check yet. **Do not write any of these before checking.**

| Candidate | AU vol | Traffic potential | Risk to check for |
| --- | --- | --- | --- |
| google ads agency melbourne | 1,000 | **1,500** | Map pack. City terms are where packs live. |
| google ads agency sydney | 1,000 | 300 | Same, and TP is only 300. |
| **cpm calculator** | **2,200** | **1,300** | Calculator SERPs are owned by DR 90 tool sites. |
| google shopping agency | 500 | 150 | Thin tail. |
| ltv calculator | 50 | **500** | Head is tiny; the tail is the whole case. |
| google ads cost calculator | 30 | **400** | Same shape. |
| top ai consulting firms (US) | 500 | **3,700** | Clutch DR 91, Reddit DR 95 on the sibling term. |
| best ai consulting firms (US) | 400 | **4,100** | leewayhertz DR 72 holds #2 with 3,604 traffic. |

`ai consultant brisbane` (400) stays parked: `/ai-consultant-sydney` is **one test, not
the start of a city set**, and the Sydney result answers whether the pattern works.

---

## Tier 3 — support pages, after Tier 1

Informational pages that feed the money pages. Small heads, usable tails, and the
`/gst-on-facebook-advertising` precedent says thin competition beats big volume.

- `google ads cost australia` — 100, TP **400**
- `how much do google ads cost` — 100, TP **450**
- `google ads audit` — 100, difficulty 0
- `google ads management cost` — 70

Fold these into one cost page rather than four thin ones, the way
`/facebook-ads-cost-australia` already works, and give it the `COMPUTE` calculator
treatment — that needs an entry in **both** `layout.js` and `site.js`, and the no-JS
diff test run after.

---

## Tier 4 — the listings, which outrank everything above

Full table with verified authority in `DIRECTORIES.md`. Short version: the SERPs for
the terms buyers actually use are **held by directories, not agencies** — Clutch DR 91,
Semrush Agency Partners DR 92, DesignRush DR 90, the National AI Centre DR 85, Sortlist
DR 81, DAN DR 76, Twine DR 74 — and `sandlabs.com.au` reaches DR 25 on 418 referring
domains while this domain sits at **0.3 on 415**. A form each.

**This is the highest-return work on the page and none of it is a page.** Start with
the National AI Centre nomination: free, `.gov.au`, DR 85, needs the ABN.

---

## Do not build. Measured, and recorded so it is not re-proposed.

| Term | AU vol | Why not |
| --- | --- | --- |
| google ads agency | 4,300 | **DR 35 floor at #9.** Walled. |
| ppc agency | 1,900 | **DR 30 floor at #8**, Semrush #7, Clutch #10. Walled. |
| digital marketing agency | 6,700 | Map pack, then Semrush 92, Sortlist 81, Reddit 95. |
| seo agency | 7,300 | Every organic result DR 52–92. |
| google ads management | 2,700 | Difficulty 61. |
| ai agents | 2,600 | Difficulty 79. |
| ai automation | 1,700 | Definitional — Microsoft, AWS, Zapier. |
| ai agency australia | 350 | SERP is **all directories**. Get listed instead. |
| ai consultant australia | 150 | No measured SERP. |
| content automation | 80 | **Traffic potential 0.** |
| content marketing automation | 60 | Traffic potential 10. |
| growth systems | 20 | Our own language. Nobody searches it. |
| best ai agency australia | 0 | AU round-up demand is zero across every phrasing. |
| ai agency directory | 0 | Same. Do not build a directory of our own. |

**The whole content-automation cluster is about 920 a month against about 9,650 for
paid ads** — and roughly 6,200 of that paid-ads figure sits behind the wall above. It
stays positioning, not a page, exactly as `CLAUDE.md` already says.

---

## Positioning

- **Homepage headline** — done: *"Ads, content, AI systems, and advice."* Four nouns,
  one per line of the business, growth carried by the eyebrow above it.
- **`/services`** needs paid search added as a line, and the Google Ads builds linked
  from it. It is the only page that describes the whole range.
- **`/paid-ads`** should name search alongside Meta and TikTok once the Google pages
  exist, or the range page and the ads page disagree.
- **Internal links** — several pages predate the repositioning and route everything to
  Meta. `/ai-marketing-agency` was fixed; check the rest before writing new copy.
- **`og:` pairs** are not compared to `<title>` by `check.js`. Any title change here is
  a hand edit of the `og:` pair on the same commit.

## Sequence

1. National AI Centre nomination, and the free directory listings behind it.
2. `/adwords-agency` and `/google-ads-consultant`, with `OWNERSHIP_SEARCH`.
3. SERP-check the Tier 2 list; promote what survives.
4. The Google Ads cost page, with its calculator in both files.
5. `/best-ai-seo-agencies`, under the three rules in `DIRECTORIES.md`.

Deploy, confirm live, **then** `node tools/indexnow.js` — never before.
