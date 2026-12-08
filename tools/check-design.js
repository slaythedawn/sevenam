/* Design-system drift check, run from check.js.

   The site reached 20 distinct font sizes, 10 clamp ramps and 8 section
   paddings before anyone wrote the scale down. None of it was a decision; each
   value was a page being built in isolation. DESIGN.md is now the scale, and
   this fails the build on anything off it.

   The lists below must match the tables in DESIGN.md. Adding a value here
   without adding it there is how the drift starts again: change both, in the
   same commit. */

/* 15 steps. 18, 22, 24, 27 and 32 were collapsed onto their neighbours: each
   had under 40 uses against thousands, and a 1-2px step is drift, not a
   decision. */
const SIZES = [11, 12, 13, 14, 15, 16, 17, 19, 20, 21, 23, 26, 30, 34, 40];

const CLAMPS = [
  'clamp(40px, 6vw, 84px)',     // display-xl: hero h1
  'clamp(38px, 5.4vw, 74px)',   // display   : closing h2
  'clamp(34px, 4.6vw, 64px)',   // section-xl
  'clamp(32px, 4vw, 56px)',     // section-lg
  'clamp(30px, 3.6vw, 50px)',   // section   , the default h2
  'clamp(26px, 3vw, 40px)',     // section-sm, table h2
  'clamp(24px, 2.6vw, 34px)',   // section-xs
  'clamp(18px, 2vw, 24px)',     // lead
];

/* Section rhythm, DESIGN.md. Maximum is the documented desktop step; the
   minimum is about half, so a phone is not padded to a desktop number. */
const SECTION_PADS = [
  'clamp(36px, 5.8vw, 72px)',    // compact band, related links
  'clamp(44px, 7vw, 88px)',      // pills, secondary strip
  'clamp(48px, 7.7vw, 96px)',    // table section, tool strip
  'clamp(56px, 9vw, 112px)',     // the default, standard prose section
  'clamp(65px, 10.4vw, 130px)',  // closing CTA only
];

const TRACKING = ['0', '0.04em', '0.06em', '0.08em', '0.1em', '0.12em', '0.14em',
  '-0.01em', '-0.015em', '-0.02em', '-0.025em', '-0.03em', '-0.035em'];

const RADII = [2, 3, 4, 6, 8, 100];

/* Colour is the one thing that must never drift: the palette is nine values and
   a tenth is a brand bug, not a style choice. Stored as rgb() because that is
   what the browser serialises the design bundle to. */
const COLOURS = new Set([
  'rgb(10, 10, 10)', 'rgb(22, 22, 19)', 'rgb(35, 35, 32)',
  'rgb(216, 255, 0)', 'rgb(204, 255, 0)',
  'rgb(247, 247, 245)', 'rgb(227, 227, 221)',
  'rgb(201, 201, 194)', 'rgb(181, 181, 173)', 'rgb(85, 85, 79)',
  'rgb(154, 154, 146)', 'rgb(255, 255, 255)', 'rgb(0, 0, 0)',
  /* Promoted from strays to real tokens, each placed by measured contrast on
     Paper: Ink soft 11.16:1, Muted on paper 5.01:1, Faint on paper 3.24:1
     (large text only). See the contrast ladder in DESIGN.md. */
  'rgb(55, 55, 50)', 'rgb(107, 107, 99)', 'rgb(138, 138, 130)',
]);

function checkDesign(file, html, fullHtml) {
  return checkDesignInner(file, html, fullHtml);
}

function checkDesignInner(file, html, fail) {
  /* The injected theme block IS the system: it defines the elevation and glass
     layer that DESIGN.md documents, so checking it against the scale would have
     it fail its own rules. Everything outside it is still policed. */
  html = html.replace(/<style id="sv-theme">[\s\S]*?<\/style>/, '');
  for (const [, px] of html.matchAll(/font-size: (\d+)px/g)) {
    if (!SIZES.includes(Number(px))) {
      fail(file, `off-scale font-size ${px}px: see DESIGN.md`);
    }
  }
  for (const [, c] of html.matchAll(/font-size: (clamp\([^)]*\))/g)) {
    if (!CLAMPS.includes(c)) fail(file, `off-scale ${c}: off the display ramp set in DESIGN.md`);
  }
  /* Ground-change headroom.

     Sections carry `padding-top: 0` where the one above them shares a ground,
     so a stacked run does not double up. That is correct, and it has one
     exception: across a change of ground the previous section's bottom padding
     sits on the far side of a visible colour edge and does nothing for the
     section below it, so the first line lands flush against the boundary.

     Measured on the homepage before this rule existed: the "Everything we run"
     section had 0px between its top edge and its first line of text, at 390px
     and at 1280px alike, directly under an Ink band. */
  {
    const SECTION = /<section([^>]*?)style="([^"]*)"/g;
    const isInk = (v) => ['rgb(10,10,10)', 'rgb(22,22,19)', '#0a0a0a', '#161613']
      .includes(v.replace(/\s/g, '').toLowerCase());
    let prev = null;
    for (const [, , style] of html.matchAll(SECTION)) {
      const pad = /padding:\s*([^;"]+)/.exec(style);
      if (!pad) continue;
      const bg = /background(?:-color)?:\s*(rgb\([^)]*\)|#[0-9a-fA-F]{3,8})/.exec(style);
      const ground = bg && isInk(bg[1]) ? 'ink' : 'paper';
      const top = (pad[1].trim().match(/clamp\([^)]*\)|[-\w.%]+/) || [])[0];
      if (prev !== null && ground !== prev && (top === '0' || top === '0px')) {
        fail(file, 'section changes ground but has no top padding: across a colour '
          + 'edge the band above cannot pad it, so its first line sits flush. '
          + 'See Section rhythm in DESIGN.md');
      }
      prev = ground;
    }
  }

  /* Section rhythm. The code had drifted to eleven vertical values (88, 96,
     100, 104, 110, 112, 120, 128, 130, 132, 140) against the five steps
     DESIGN.md documents, and because every one was a desktop number applied at
     every width, a 390px phone carried 112px of padding under a card that
     already had 40px of its own: 125-160px of dead space below the last line
     of every section. Each step is now a clamp whose maximum is the documented
     desktop value, so desktop is unchanged and the phone gets about half.
     A value under 64px is a card or nav internal, not section rhythm. */
  for (const [, v] of html.matchAll(/padding: ([^;"']*?) 32px(?:[^;"']*?)?(?=[;"'])/g)) {
    for (const m of v.matchAll(/clamp\([^)]*\)|\d+px/g)) {
      const t = m[0];
      if (t.startsWith('clamp')) {
        if (!SECTION_PADS.includes(t)) {
          fail(file, `off-scale section padding ${t}: see Section rhythm in DESIGN.md`);
        }
      } else if (Number(t.replace('px', '')) >= 64) {
        fail(file, `fixed section padding ${t}: use the responsive step from DESIGN.md`);
      }
    }
  }
  for (const [, t] of html.matchAll(/letter-spacing: (-?[\d.]+em)/g)) {
    if (!TRACKING.includes(t)) fail(file, `off-scale letter-spacing ${t}: see DESIGN.md`);
  }
  for (const [, px] of html.matchAll(/border-radius: (\d+)px/g)) {
    if (!RADII.includes(Number(px))) fail(file, `off-scale border-radius ${px}px: see DESIGN.md`);
  }
  /* No elevation. Blur is what makes a shadow read as height, and one lifted
     surface makes every flat one beside it look unfinished.

     A zero-blur spread is a ring, not a shadow: it is how the Volt halo on the
     7px status dot is drawn, and there is no other way to paint an outline that
     does not affect layout. Allowed; blurred shadows are not. */
  for (const [, shadow] of html.matchAll(/box-shadow: ([^;"]*)/g)) {
    if (/^\s*none\s*$/.test(shadow)) continue;
    const lengths = shadow.match(/-?[\d.]+px/g) || [];
    const blur = lengths.length >= 3 ? parseFloat(lengths[2]) : 0;
    if (blur > 0) {
      fail(file, `box-shadow with ${blur}px blur: the system has no elevation (DESIGN.md)`);
    }
  }
  for (const [, c] of html.matchAll(/(?:^|[^-])color: (rgb\([^)]*\))/g)) {
    if (!COLOURS.has(c)) fail(file, `off-palette colour ${c}, not in the DESIGN.md palette`);
  }
}

module.exports = { checkDesign };
