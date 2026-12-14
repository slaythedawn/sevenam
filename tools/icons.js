/* The icon set.
 *
 * Added 14 December. The site had 21 SVG elements across 96 pages, all of them
 * one-offs on three pages, so there was no icon vocabulary at all: every card
 * was type, a hairline and an ordinal. That is why the service strip read as a
 * list of links rather than a set of things you can buy.
 *
 * The rules, so a seventeenth icon drawn next year still belongs:
 *
 *   - 24x24 box, drawn on a 2px grid inside a 20px live area, so every icon
 *     optically matches the next one at 20px and at 28px.
 *   - Stroke only. 1.5px, round caps, round joins, no fills, no two weights.
 *     A filled icon beside a stroked one is the loudest tell of a set that was
 *     assembled rather than drawn.
 *   - currentColor, never a named token. They inherit, so the same icon is
 *     correct on ink and on paper, and the contrast checker sees the real pair.
 *   - The diagonal is 45 degrees wherever one appears, matching the stroke of
 *     the 7 in img/favicon.svg. That one angle is what makes them look related.
 *   - aria-hidden and focusable=false: every one of them sits next to its own
 *     label, so announcing it would just repeat the label.
 *
 * icon(name, size) returns the markup. An unknown name throws rather than
 * rendering nothing, because a silently missing icon is how a card ends up
 * with a hole in it on 96 pages.
 */

const P = {
  /* reach and targeting */
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.2"/>',
  /* paid search: a query, answered */
  search: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l4.5 4.5"/>',
  /* creative: frames stacked, the top one offset */
  layers: '<rect x="3" y="7.5" width="12.5" height="12.5" rx="2"/><path d="M8.5 7.5V5.5a2 2 0 0 1 2-2H19a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2h-2"/>',
  /* organic social: a broadcast arc */
  signal: '<path d="M5.5 8.5a9 9 0 0 1 13 0"/><path d="M8.5 12a5 5 0 0 1 7 0"/><circle cx="12" cy="16.5" r="1.6"/>',
  /* email */
  mail: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.8 7l7.1 5.2a2 2 0 0 0 2.2 0L20.2 7"/>',
  /* automation: nodes wired together */
  flow: '<rect x="3" y="4" width="6" height="6" rx="1.5"/><rect x="15" y="14" width="6" height="6" rx="1.5"/><path d="M9 7h4a2 2 0 0 1 2 2v8"/>',
  /* consulting: a considered answer */
  compass: '<circle cx="12" cy="12" r="8.5"/><path d="M15.2 8.8l-2 4.4-4.4 2 2-4.4z"/>',
  /* AI search: a question that gets quoted back */
  quote: '<path d="M9.5 6.5H5.5a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h2v1.5a3 3 0 0 1-3 3"/><path d="M20.5 6.5h-4a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h2v1.5a3 3 0 0 1-3 3"/>',
  /* the written decision */
  doc: '<path d="M14 3.5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5z"/><path d="M14 3.5v5h5"/><path d="M8.5 13h7M8.5 16.5h4.5"/>',
  /* approval */
  check: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 12.2l2.4 2.4 4.6-5"/>',
  /* ownership */
  key: '<circle cx="8" cy="12" r="4"/><path d="M12 12h8.5"/><path d="M17.5 12v3M20.5 12v2"/>',
  /* a fixed fee */
  tag: '<path d="M11.5 3.5H5.5a2 2 0 0 0-2 2v6l9 9a2 2 0 0 0 2.8 0l5.2-5.2a2 2 0 0 0 0-2.8z"/><circle cx="8.2" cy="8.2" r="1.3"/>',
  /* speed */
  bolt: '<path d="M13.5 3L6 13.5h5L10.5 21 18 10.5h-5z"/>',
  /* the read */
  scan: '<path d="M3.5 8V6a2.5 2.5 0 0 1 2.5-2.5h2"/><path d="M16 3.5h2A2.5 2.5 0 0 1 20.5 6v2"/><path d="M20.5 16v2a2.5 2.5 0 0 1-2.5 2.5h-2"/><path d="M8 20.5H6A2.5 2.5 0 0 1 3.5 18v-2"/><path d="M3.5 12h17"/>',
  /* guardrails */
  shield: '<path d="M12 3.2l7 2.6v5.4c0 4.2-2.8 7.4-7 9.6-4.2-2.2-7-5.4-7-9.6V5.8z"/>',
  /* the data it reads */
  database: '<ellipse cx="12" cy="6" rx="7.5" ry="3"/><path d="M4.5 6v12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6"/><path d="M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"/>',
  /* brand assets */
  image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="8.8" cy="9.8" r="1.6"/><path d="M4 16.5l4.5-4.5 4 4 3-3 4.5 4.5"/>',
  /* a change actioned */
  play: '<circle cx="12" cy="12" r="8.5"/><path d="M10.3 8.9l5.2 3.1-5.2 3.1z"/>',
  /* goes somewhere */
  arrow: '<path d="M7 17L17 7"/><path d="M9 7h8v8"/>',
};

/* 45 degrees, the angle of the 7 in the favicon, is the family resemblance.
   Anything drawn later that does not use it will look like a guest. */
function icon(name, size) {
  const d = P[name];
  if (!d) throw new Error(`icon: no such icon "${name}". Have: ${Object.keys(P).join(', ')}`);
  const s = size || 22;
  return `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" ` +
    `stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" ` +
    `aria-hidden="true" focusable="false" style="display: block; flex-shrink: 0;">${d}</svg>`;
}

/* The tile is the icon's dressed form, and the reason the set stops looking
   like a stock pack: a volt rounded square with the mark knocked out in ink,
   which is exactly how img/favicon.svg is built. Four treatments were rendered
   side by side before picking it. A bigger plain stroke was just bigger; an ink
   tile with a paper glyph was strong but read as generic SaaS; an outlined tile
   was too quiet to be worth the space.

   It is a graphic, not text, so volt's 1.6:1 against paper does not apply, and
   the glyph inside it is ink on volt, which is the highest contrast pair the
   palette has. The corner radius is 12 of 48, the same ratio as the favicon's
   14 of 64. */
function tile(name, size) {
  const box = size || 48;
  const glyph = Math.round(box * 0.54);
  /* 8px, not a ratio of the box. The favicon's 14-of-64 would want 11px at
     48 and 8px at 34, and 11 is not on the radius scale in DESIGN.md. Adding
     a value to that scale to make one component happy is how it ends up with
     twenty of them, so both sizes snap to the 8 that is already there. */
  const radius = 8;
  return `<span style="display: inline-flex; align-items: center; justify-content: center; ` +
    `flex-shrink: 0; width: ${box}px; height: ${box}px; border-radius: ${radius}px; ` +
    `background: rgb(216, 255, 0); color: rgb(10, 10, 10);">${icon(name, glyph)}</span>`;
}

module.exports = { icon, tile, NAMES: Object.keys(P) };
