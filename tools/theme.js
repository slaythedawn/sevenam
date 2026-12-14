/* The depth layer.

   Injected into every page by build-pages.js as one <style id="sv-theme">
   block. It is a separate layer on purpose: the pages carry inline styles with
   no classes, so the only stable hooks are attribute-substring selectors on
   those inline styles. Keeping all of it here means the look can be tuned or
   reverted in one file rather than across 68.

   Everything is additive. Remove this block and the site renders exactly as it
   did before: flat, but correct. */

const THEME = `
/* ============================================================== the nav ====
   A floating capsule rather than a bar welded to the top of the viewport. The
   header goes transparent and loses its rule; the inner row becomes a
   translucent pill that blurs whatever is behind it, so it reads over the hero
   image and over paper sections alike.

   [data-nav-bar] and [data-nav-links] are behaviour hooks for site.js and are
   only styled here, never restructured. */
header[style*="position: sticky"] {
  /* fixed, not sticky. Sticky keeps the header in flow, so a transparent one
     lets the page background show above the hero and the pill floats over a
     white strip. Fixed lifts it out, the hero fills from y=0 behind it, and the
     first section takes the height back as padding. */
  position: fixed !important;
  left: 0; right: 0;
  background: transparent !important;
  border-bottom: 0 !important;
  top: 14px !important;
  padding: 0 20px;
  pointer-events: none;
}
header[style*="position: sticky"] [data-nav-bar] {
  pointer-events: auto;
  min-height: 62px !important;
  padding: 9px 10px 9px 22px !important;
  border-radius: 999px;
  /* Near-solid. At .72 the pill went muddy grey over Paper sections and the nav
     links lost contrast: a translucent dark fill only works when what is behind
     it is reliably dark, and half these pages open on Paper. */
  background: rgba(10, 10, 10, 0.92);
  backdrop-filter: blur(20px) saturate(160%);
  -webkit-backdrop-filter: blur(20px) saturate(160%);
  border: 1px solid rgba(255, 255, 255, 0.10);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.10),
    0 16px 40px -16px rgba(0, 0, 0, 0.8);
}

/* The hero sits under a floating nav now, so it needs the height back that the
   old sticky bar used to occupy. */
main > section:first-of-type { padding-top: 128px !important; }

/* On a phone the nav wraps to more than one line, so a fixed header of unknown
   height cannot be cleared by a fixed padding: the h1 ended up underneath it on
   several pages. Below the wrap it goes back to sticky and in flow, which pushes
   content down by exactly its own height whatever that turns out to be. The
   floating capsule is a desktop flourish.

   This breakpoint must match the one in the page stylesheet that sends
   [data-nav-links] to its own full-width row, and the min-width in setupNav().
   All three are 939px, because 940 is the first width where the EIGHT links,
   the logo and the button fit on one line: measured after the Automation tab
   was added, which pushed it up from 830.

   It used to say 640 here and 780 there, and the gap between them was a fixed
   999px-radius pill wrapped to three rows and 152px tall: the capsule shape
   broke, and because the hero only takes back a fixed 128px of padding, a 152px
   nav sat on top of the h1. Change one of these two numbers and you must change
   the other, and re-measure the fit width if a nav link is ever added. */
@media (max-width: 939px) {
  header[style*="position: sticky"] {
    position: sticky !important;
    top: 0 !important; padding: 0;
    background: rgba(10, 10, 10, 0.94) !important;
    backdrop-filter: blur(18px) saturate(150%);
    -webkit-backdrop-filter: blur(18px) saturate(150%);
  }
  header[style*="position: sticky"] [data-nav-bar] {
    border-radius: 0; border: 0; background: transparent; box-shadow: none;
    min-height: 0 !important; padding: 10px 16px !important;
    gap: 8px 12px !important;
  }
  /* Not zero. The floating capsule needed 128px taken back; an in-flow bar needs
     none of it, but taking all of it away left 2px between the nav and the
     eyebrow on every page, which read as the header sitting on the content. */
  main > section:first-of-type { padding-top: 44px !important; }

  /* The page stylesheet sends the links to their own full-width row, which put
     the logo, the button and the links on three separate lines: 156px of
     sticky nav, 18% of a phone viewport, held there for the whole scroll. The
     links scroll horizontally anyway, so they do not need the full width: they
     take the remaining space on the button's line instead and the bar comes
     down to 105px at every width from 320 up. */
  /* Tried and reverted: a blanket "padding: 80px" on every section made the
     homepage LONGER, 18,856px to 19,176px. Most sections are deliberately set to
     padding-top: 0 so a stacked run does not double up, and a blanket rule put
     80px back on every one of them. Section padding is 6.5% of this page: the
     height is the content, and the only real lever is showing less of it. */

  /* The hamburger. Everything here is scoped to [data-nav-ready], which only
     setupNav() sets, so with JS off none of it applies and the links stay the
     scrolling row below, rather than hiding behind a button that cannot open. */
  [data-nav-toggle] { display: inline-flex !important; color: #F7F7F5 !important; }
  /* space-between across three items pushed the logo into the middle-right once
     the button joined the row. Pack them left and let the nav claim the rest. */
  [data-nav-bar][data-nav-ready] { justify-content: flex-start !important; }
  [data-nav-bar][data-nav-ready] > a:first-of-type { margin-right: auto !important; }
  [data-nav-bar][data-nav-ready] [data-nav-links] { display: none !important; }
  [data-nav-bar][data-nav-ready][data-nav-open] [data-nav-links] {
    display: flex !important;
    order: 3 !important;
    width: 100% !important;
    flex: 0 0 100% !important;
    flex-direction: column !important;
    align-items: stretch !important;
    gap: 0 !important;
    overflow: visible !important;
    padding: 8px 0 4px !important;
    margin-top: 6px !important;
    border-top: 1px solid rgba(255, 255, 255, 0.12) !important;
    -webkit-mask-image: none !important;
    mask-image: none !important;
  }
  /* A stacked link is a row you tap, not a word you aim at. */
  [data-nav-bar][data-nav-ready][data-nav-open] [data-nav-links] > * {
    display: block !important;
    width: 100% !important;
    padding: 13px 4px !important;
    font-size: 17px !important;
  }

  [data-nav-links] {
    order: 0 !important;
    width: auto !important;
    flex: 1 1 0 !important;
    min-width: 0 !important;
    overflow-x: auto !important;
    justify-content: flex-start !important;
    padding-bottom: 0 !important;
    /* Sharing a line with the button means the last link gets sliced mid-word at
       the scroll edge, which reads as broken rather than as "there is more".
       The fade turns the cut into an affordance; the padding keeps the text off
       the button. */
    padding-right: 14px !important;
    -webkit-mask-image: linear-gradient(to right, #000 calc(100% - 20px), transparent);
    mask-image: linear-gradient(to right, #000 calc(100% - 20px), transparent);
  }
}

/* The hamburger exists only below the breakpoint; above it the seven links fit
   on one line and a menu button would be a step backwards. */
[data-nav-toggle] { display: none; }

/* ======================================================= grid robustness ==
   A grid item will not shrink below its own min-content width unless it is told
   it may, and a track that cannot shrink pushes the whole grid past its
   container. Chromium resolved the case-study strip to one column on a phone;
   Safari widened the layout viewport instead and rendered two columns with the
   second sliced off the screen: cards side by side, the right one wrapping one
   word per line.

   min-width: 0 on grid children is the fix for that class of bug in every
   engine, and it is a no-op wherever the content already fits. */
main [style*="display: grid"] > * { min-width: 0; }

/* The other half of it. auto-fit can resolve to a single track on a narrow
   screen, and a "grid-column: span 2" child then demands a second one, which
   the engine invents. index.html already neutralised the span below 720px;
   moving it here extends the same guard to all 71 pages and up to the width
   where a second column is genuinely wanted. */
@media (max-width: 829px) {
  main [style*="grid-column: span 2"] { grid-column: auto !important; }
}

/* And the half that min-width: 0 did not fix. Reported again from a real
   iPhone after the first attempt shipped: two case-study cards side by side,
   the second sliced off the screen, its text wrapping one word per line.

   The card grids are written minmax(min(240px, 100%), 1fr), and that min()
   is the guard that is supposed to let a track shrink below its floor on a
   narrow screen. Chromium honours it. WebKit resolves the 100% against a
   container width it does not consider definite yet, keeps the pixel floor,
   fits two tracks it has no room for, and overflows.

   So stop asking an engine to work it out. Below the width where a second
   column could honestly fit, name one column outright. The substring
   "minmax(min(" hits exactly the ~100 card grids and none of the small stat
   grids, which are written minmax(180px, 1fr) and are meant to sit two-up on
   a phone: forcing those to one column is what made the page taller last
   time.

   Two thresholds because the floors differ: a 280px-and-up card needs
   2*280 + 20 gap + 64 section padding before a second column is real. */
@media (max-width: 719px) {
  main [style*="minmax(min(3"] { grid-template-columns: 1fr !important; }
}
@media (max-width: 599px) {
  main [style*="minmax(min(2"] { grid-template-columns: 1fr !important; }
}

/* ============================================================ atmosphere ==
   Ink sections become floating panels rather than full-bleed bands: inset from
   the page edge with a large radius, over a Volt mesh. Glass needs something
   behind it to refract, and a flat #0A0A0A gives it nothing: this is what makes
   the tiles read as glass rather than as grey rectangles.

   The hero keeps its full bleed; only the sections below float. */
main section[style*="background: rgb(10, 10, 10)"] {
  position: relative; isolation: isolate;
  border-radius: 36px;
  margin: 0 24px;
  /* clip, not hidden: overflow-clip-margin lets a card's 4px hover lift and its
     glow cross the panel edge without being sliced off, while the corners still
     clip. "hidden" cut the top off every card sitting flush to the edge. */
  overflow: clip;
  overflow-clip-margin: 16px;
}
/* A run of adjacent Ink sections is one panel, not a stack of them. Without
   this, three sections in a row each round separately and the internal seams
   read as a rendering bug. Square the inside edges; keep the outer corners. */
main > section[style*="background: rgb(10, 10, 10)"] + section[style*="background: rgb(10, 10, 10)"] {
  border-top-left-radius: 0; border-top-right-radius: 0;
}
main > section[style*="background: rgb(10, 10, 10)"]:has(+ section[style*="background: rgb(10, 10, 10)"]) {
  border-bottom-left-radius: 0; border-bottom-right-radius: 0;
}

/* The footer is full-bleed Ink and sits outside main, so a floating last section
   left a 24px notch either side of it: visible on 63 of 68 pages. The last Ink
   section merges into the footer instead: full width, with the shoulder rounded
   where it rises out of a Paper section above. Closing CTA and footer then read
   as one dark base rather than a panel dropped onto a bar. */
main > section[style*="background: rgb(10, 10, 10)"]:last-child {
  margin: 0;
  border-radius: 36px 36px 0 0;
}
/* Unless it continues a run of Ink, in which case there is no shoulder to round. */
main > section[style*="background: rgb(10, 10, 10)"] + section[style*="background: rgb(10, 10, 10)"]:last-child {
  border-radius: 0;
}

/* The hero is full bleed. Anything continuing straight out of it has to be too,
   or a full-width band flows into an inset panel and the corners look broken. */
main > section[style*="background: rgb(10, 10, 10)"]:first-of-type,
main > section[style*="background: rgb(10, 10, 10)"]:first-of-type + section[style*="background: rgb(10, 10, 10)"] {
  border-radius: 0 !important; margin: 0;
}
main section[style*="background: rgb(10, 10, 10)"]::before {
  content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none;
  background:
    radial-gradient(880px 520px at 84% -10%, rgba(216, 255, 0, 0.22), transparent 58%),
    radial-gradient(720px 480px at 10% 106%, rgba(216, 255, 0, 0.13), transparent 60%),
    radial-gradient(1100px 700px at 50% 50%, rgba(255, 255, 255, 0.07), transparent 72%);
}

/* Grain. A flat gradient on a large dark panel bands on cheap screens and reads
   as digital; a little noise breaks the ramp and gives the surface a material.
   Generated inline so it costs no request. */
main section[style*="background: rgb(10, 10, 10)"]::after {
  content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none;
  opacity: 0.24; mix-blend-mode: overlay;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)'/%3E%3C/svg%3E");
}

/* ============================================================ glass tiles ==
   Cards on Ink. A real front surface: a bright top edge, a visible fill, a
   saturating blur, and a wide shadow so the tile sits above the panel. */
[style*="border: 1px solid rgb(35, 35, 32)"][style*="border-radius"] {
  /* background-IMAGE, never the shorthand. The shorthand replaces the fill, and
     several cards set their own: the homepage quote is background: rgb(22,22,19)
     with #F7F7F5 text, so replacing it turned white text onto a near-white card.
     A sheen layered over whatever colour the element already has works on every
     surface. !important is still needed: the inline "background" shorthand sets
     background-image: none, which would otherwise win. */
  background-image:
    linear-gradient(160deg, rgba(255, 255, 255, 0.11), rgba(255, 255, 255, 0.025) 58%) !important;
  backdrop-filter: blur(22px) saturate(150%);
  -webkit-backdrop-filter: blur(22px) saturate(150%);
  border-color: rgba(255, 255, 255, 0.17) !important;
  border-radius: 16px !important;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.24),
    inset 0 -1px 0 rgba(0, 0, 0, 0.35),
    0 28px 60px -24px rgba(0, 0, 0, 0.95);
  transition: transform 0.5s cubic-bezier(0.2, 0.7, 0.2, 1),
              box-shadow 0.5s cubic-bezier(0.2, 0.7, 0.2, 1),
              border-color 0.3s ease;
}
/* Movement means clickable. A lift is a promise that something happens on click,
   and 49 of the 107 cards on this site are not links at all: hovering one and
   getting a lift is a false affordance.

   So the lift belongs to cards that ARE an <a>, where the whole surface is the
   target. Everything else gets an acknowledgement without a promise: the edge
   brightens and the sheen lifts, nothing moves, and the cursor stays an arrow. */
a[style*="border: 1px solid rgb(35, 35, 32)"][style*="border-radius"]:hover {
  transform: translateY(-4px);
  border-color: rgba(216, 255, 0, 0.5) !important;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.3),
    0 36px 70px -26px rgba(0, 0, 0, 1),
    0 0 34px -6px rgba(216, 255, 0, 0.22);
}
[style*="border: 1px solid rgb(35, 35, 32)"][style*="border-radius"]:not(a):hover {
  transform: none;
  border-color: rgba(255, 255, 255, 0.26) !important;
  background-image:
    linear-gradient(160deg, rgba(255, 255, 255, 0.155), rgba(255, 255, 255, 0.04) 58%) !important;
}

/* ================================================================= depth ==
   Paper cards get a larger radius and a real lift. 4-6px corners are what make
   a layout read as utilitarian; 16px is the single biggest visual change here. */
[style*="background: rgb(255, 255, 255)"][style*="border-radius: 6px"],
[style*="background: rgb(255, 255, 255)"][style*="border-radius: 8px"],
[style*="background: rgb(255, 255, 255)"][style*="border-radius: 4px"] {
  border-radius: 16px !important;
  box-shadow:
    0 2px 4px rgba(10, 10, 10, 0.05),
    0 18px 44px -18px rgba(10, 10, 10, 0.24);
  transition: transform 0.5s cubic-bezier(0.2, 0.7, 0.2, 1),
              box-shadow 0.5s cubic-bezier(0.2, 0.7, 0.2, 1);
}
a[style*="background: rgb(255, 255, 255)"]:hover {
  transform: translateY(-4px);
  box-shadow:
    0 2px 4px rgba(10, 10, 10, 0.06),
    0 32px 64px -20px rgba(10, 10, 10, 0.3);
}
/* Same rule on Paper: a card that is not a link does not move. */
[style*="background: rgb(255, 255, 255)"][style*="border-radius: 6px"]:not(a):hover,
[style*="background: rgb(255, 255, 255)"][style*="border-radius: 8px"]:not(a):hover {
  transform: none;
  box-shadow:
    0 2px 4px rgba(10, 10, 10, 0.06),
    0 20px 48px -18px rgba(10, 10, 10, 0.26);
}

/* Clip children to the new corner. Rounding the image itself only works when
   it is a direct child; overflow does it however the card is nested, which is
   what stops a square image corner punching through a rounded card. */
[style*="background: rgb(255, 255, 255)"][style*="border-radius: 6px"],
[style*="background: rgb(255, 255, 255)"][style*="border-radius: 8px"],
[style*="background: rgb(255, 255, 255)"][style*="border-radius: 4px"],
[style*="border: 1px solid rgb(35, 35, 32)"][style*="border-radius"] {
  overflow: hidden;
}

/* ============================================================== actions ===
   Pill geometry on buttons: the other half of what makes 4px corners read as
   dated. Volt CTAs bloom rather than cast grey. */
a[style*="background: rgb(216, 255, 0)"],
a[style*="border: 1px solid rgb(85, 85, 79)"],
button[style*="background: rgb(216, 255, 0)"] {
  border-radius: 999px !important;
  transition: transform 0.35s cubic-bezier(0.2, 0.7, 0.2, 1), box-shadow 0.35s ease;
}
a[style*="background: rgb(216, 255, 0)"]:hover,
button[style*="background: rgb(216, 255, 0)"]:hover {
  transform: translateY(-2px);
  box-shadow: 0 16px 40px -10px rgba(216, 255, 0, 0.55);
}
a[style*="border-radius: 100px"] { transition: box-shadow 0.35s ease, border-color 0.3s ease; }
a[style*="border-radius: 100px"]:hover { box-shadow: 0 8px 22px -8px rgba(10, 10, 10, 0.3); }

/* =============================================================== motion ===
   Reveals stagger by position so a row arrives in sequence. */
[data-reveal]:nth-child(2) { transition-delay: 80ms; }
[data-reveal]:nth-child(3) { transition-delay: 160ms; }
[data-reveal]:nth-child(4) { transition-delay: 240ms; }
[data-reveal]:nth-child(5) { transition-delay: 320ms; }
[data-reveal]:nth-child(6) { transition-delay: 400ms; }

/* Surfaces keep their depth and lose every movement. The glass is a look. */
@media (prefers-reduced-motion: reduce) {
  [style*="border: 1px solid rgb(35, 35, 32)"],
  [style*="background: rgb(255, 255, 255)"],
  a[style*="background: rgb(216, 255, 0)"],
  a[style*="border-radius: 100px"] { transition: none !important; }
  [style*="border: 1px solid rgb(35, 35, 32)"]:hover,
  a[style*="background: rgb(255, 255, 255)"]:hover,
  a[style*="background: rgb(216, 255, 0)"]:hover { transform: none !important; }
  [data-reveal] { transition-delay: 0ms !important; }
}

/* A narrow phone has no room for an inset panel. */
@media (max-width: 640px) {
  main section[style*="background: rgb(10, 10, 10)"] { margin: 0; border-radius: 0; }
}

@media print {
  [style*="border: 1px solid rgb(35, 35, 32)"] {
    backdrop-filter: none !important; -webkit-backdrop-filter: none !important;
    box-shadow: none !important;
  }
  main section[style*="background: rgb(10, 10, 10)"] { margin: 0; border-radius: 0; }
  main section[style*="background: rgb(10, 10, 10)"]::before,
  main section[style*="background: rgb(10, 10, 10)"]::after { display: none; }
}

/* ====================================================== legible muted text ==
   #55554F is the "body on paper" token. On Paper it is 7.2:1; on Ink it is
   2.64:1, which is illegible and fails AA outright, and it had leaked onto
   dark surfaces on all 68 pages, most visibly in the footer and inside the
   dark cards. The page HTML is inline styles with no classes, so the colour
   cannot be corrected per element without knowing which surface each one
   actually sits on.

   A custom property solves it the way a descendant selector cannot: it
   inherits, so the *nearest* background-setting ancestor wins. A dark card
   inside a paper section resolves dark, and a white card inside an ink section
   resolves light, with no ordering games and no :not() chains. */
:root { --sv-muted: #55554F; --sv-faint: #6B6B63; }

[style*="background: rgb(10, 10, 10)"],
[style*="background: rgb(17, 17, 16)"],
[style*="background: rgb(22, 22, 19)"],
[style*="background: rgb(35, 35, 32)"],
[style*="background:#0A0A0A"],
[style*="background:#161613"] { --sv-muted: #B5B5AD; --sv-faint: #9A9A92; }

[style*="background: rgb(255, 255, 255)"],
[style*="background: rgb(250, 250, 248)"],
[style*="background: rgb(247, 247, 245)"],
[style*="background: rgb(227, 227, 221)"],
[style*="background: rgb(216, 255, 0)"] { --sv-muted: #55554F; --sv-faint: #6B6B63; }

[style*="color: rgb(85, 85, 79)"] { color: var(--sv-muted) !important; }
[style*="color: rgb(154, 154, 146)"] { color: var(--sv-faint) !important; }

/* Same problem one layer out. A control whose outline is the only thing marking
   it as a control needs 3:1 against its surface (WCAG 1.4.11), and #55554F on
   Ink is 2.64:1, so the secondary button on every dark hero had an edge you
   could not reliably see. On Paper the same value is 7:1 and stays put. Card
   hairlines are deliberately not included: a card with its own fill is not
   identified by its border, and decoration is exempt. */
:root { --sv-control-edge: #55554F; }
[style*="background: rgb(10, 10, 10)"],
[style*="background: rgb(17, 17, 16)"],
[style*="background: rgb(22, 22, 19)"],
[style*="background: rgb(35, 35, 32)"] { --sv-control-edge: #6B6B63; }
[style*="background: rgb(255, 255, 255)"],
[style*="background: rgb(250, 250, 248)"],
[style*="background: rgb(247, 247, 245)"] { --sv-control-edge: #55554F; }

a[style*="border: 1px solid rgb(85, 85, 79)"],
button[style*="border: 1px solid rgb(85, 85, 79)"] { border-color: var(--sv-control-edge) !important; }

/* The secondary hero button specifically. The custom property above resolves off
   the nearest ancestor that declares a background, and a hero that paints itself
   with an image declares none, so it kept the Paper value on a dark hero. Light
   text on that outline is only ever used on Ink, so the pair identifies the
   surface where an ancestor walk cannot. */
a[style*="border: 1px solid rgb(85, 85, 79)"][style*="color: rgb(247, 247, 245)"],
a[style*="border: 1px solid rgb(85, 85, 79)"][style*="color: rgb(255, 255, 255)"] {
  border-color: #6B6B63 !important;
}

/* Nothing sets a placeholder colour, so every field fell back to Chromium's own
   #757575: 4.3:1 on Ink and 3.9:1 on the raised surface, both under AA. The
   forms are the whole conversion path; the hint text in them has to be readable. */
input::placeholder, textarea::placeholder { color: #B5B5AD; opacity: 1; }

/* The fee calculator's percentage/retainer toggle. The active tab is filled
   Volt and unmistakable; the inactive one is transparent with muted text, so
   its outline is the only thing saying it is a control, and the glass rule
   above was repainting that edge to rgba(255,255,255,0.17), 1.58:1 on Ink.
   Keyed on aria-pressed, which site.js already maintains. */
button[data-tab][aria-pressed="false"] { border-color: #6B6B63 !important; }
button[data-tab][aria-pressed="true"] { border-color: #D8FF00 !important; }
input::-webkit-input-placeholder, textarea::-webkit-input-placeholder { color: #B5B5AD; opacity: 1; }

/* The hub's connectors. They were a static dashed border, which drew the shape
   of "wired into everything" without showing anything moving through it. The
   dashes stay the same grey; a short volt highlight travels along each wire
   TOWARDS the core, which is the direction the data actually goes: left wires
   sweep right, right wires sweep left. Tagged data-hub-wire="in" / "back" in
   document order, since the grid alternates them.

   The dashes are a repeating gradient rather than a border because a border
   cannot be offset, and the highlight is a second, non-repeating layer so the
   two can move independently. Staggered by pair so the three rows do not pulse
   in lockstep, which reads as a loading bar rather than a system.

   Hidden below 940px by each page's own stylesheet, where the hub stacks. */
[data-hub-wire] > span {
  height: 1px !important;
  border-top: 0 !important;
  background-image:
    linear-gradient(to right, rgba(216,255,0,0) 0%, rgba(216,255,0,0.6) 50%, rgba(216,255,0,0) 100%),
    repeating-linear-gradient(to right, #3A3A34 0 5px, rgba(0,0,0,0) 5px 11px);
  background-size: 52px 1px, 11px 1px;
  background-repeat: no-repeat, repeat;
  background-position: -52px 0, 0 0;
}
@media (prefers-reduced-motion: no-preference) {
  [data-hub-wire="in"] > span   { animation: hubPulse 2.6s cubic-bezier(0.4, 0, 0.3, 1) infinite; }
  [data-hub-wire="back"] > span { animation: hubPulseBack 2.6s cubic-bezier(0.4, 0, 0.3, 1) infinite; }
}
@keyframes hubPulse {
  0%   { background-position: -52px 0, 0 0; }
  70%, 100% { background-position: calc(100% + 52px) 0, 0 0; }
}
@keyframes hubPulseBack {
  0%   { background-position: calc(100% + 52px) 0, 0 0; }
  70%, 100% { background-position: -52px 0, 0 0; }
}


/* The page stylesheet sets a { color:#0A0A0A } for every link on the site,
   which is right on paper and invisible on ink: an autolinked term inside a
   dark section renders #0A0A0A on #0A0A0A, 1:1. It was on 14 links across the
   generated guides and never showed up in a text-only audit, because the colour
   is correct in the stylesheet and only wrong where it lands. A link that names
   its own colour, which is every button and every pill, is left alone. */
section[style*="background: rgb(10, 10, 10)"] a:not([style*="color:"]),
section[style*="background: rgb(22, 22, 19)"] a:not([style*="color:"]) { color: inherit; }

/* Volt is a light fill and only ever carries ink text. A remap that recoloured
   a dark section's text to paper also hit the closing CTA's button and shipped
   it at 1.07:1; this makes the fill decide the text, so it cannot happen again. */
a[style*="background: rgb(216, 255, 0)"],
button[style*="background: rgb(216, 255, 0)"] { color: #0A0A0A !important; }
`;

module.exports = { THEME };
