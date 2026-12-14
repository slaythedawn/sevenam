#!/usr/bin/env node
/* Computed-contrast check. Loads every built page in Chromium and measures
   each text run against the background actually painted behind it.
 *
 * This exists because check-design.js cannot see any of what it finds. That
 * tool reads the markup and compares colours against DESIGN.md, so a colour
 * that is legal on the surface it was written for passes even when it lands
 * on the opposite one. Three ways that happened in one afternoon:
 *
 *   - The page stylesheet sets a { color:#0A0A0A } for every link on the
 *     site. Inside an ink section that is #0A0A0A on #0A0A0A, 1:1, and it
 *     was on 110 pills and 14 autolinked terms. Both colours are on the
 *     palette; only the pairing is wrong, and the pairing is not in the
 *     markup, it is in the cascade.
 *   - A closing CTA shipped with paper text on the volt button at 1.07:1.
 *   - Three AUDIT_LINE copies were muted-on-ink over paper at 1.92:1.
 *
 * A text-only audit finds none of these, and nor does a screenshot: the one
 * that shipped was looked at and read as fine.
 *
 * It is NOT part of check.js on purpose. check.js is the commit gate and has
 * to run with nothing installed; this needs Playwright and a browser, takes
 * about a minute, and runs as its own CI job so a contrast failure is never
 * confused with a broken link.
 *
 *   node tools/check-contrast.js              every page, 1280 and 390
 *   node tools/check-contrast.js index.html   just these
 */
const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = path.join(__dirname, '..');
const PORT = 8771;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml',
  '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain',
  '.webmanifest': 'application/manifest+json', '.ico': 'image/x-icon' };

/* cleanUrls: true in vercel.json, so /about is served about.html. The pages
   link to each other without the extension and a 404 here would be read as a
   contrast pass on a page that never loaded. */
function resolve(url) {
  const clean = decodeURIComponent(url.split('?')[0]).replace(/^\/+/, '') || 'index.html';
  for (const p of [clean, clean + '.html', path.join(clean, 'index.html')]) {
    const abs = path.join(ROOT, p);
    if (abs.startsWith(ROOT) && fs.existsSync(abs) && fs.statSync(abs).isFile()) return abs;
  }
  return null;
}

const server = http.createServer((req, res) => {
  const abs = resolve(req.url);
  if (!abs) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(abs)] || 'application/octet-stream' });
  res.end(fs.readFileSync(abs));
});

/* Runs in the page. Walks every element holding its own text, resolves the
   nearest ancestor that actually paints a background, and applies the WCAG
   1.4.3 thresholds: 4.5:1, or 3:1 once the type is large enough to carry. */
function audit() {
  const lum = c => {
    const [r, g, b] = c.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const parse = s => {
    const m = /rgba?\(([^)]+)\)/.exec(s);
    if (!m) return null;
    const p = m[1].split(',').map(Number);
    return { c: [p[0], p[1], p[2]], a: p.length > 3 ? p[3] : 1 };
  };
  const bgOf = el => {
    let n = el;
    while (n && n !== document.documentElement) {
      const bg = parse(getComputedStyle(n).backgroundColor);
      if (bg && bg.a > 0.5) return bg.c;
      n = n.parentElement;
    }
    const root = parse(getComputedStyle(document.body).backgroundColor);
    return root && root.a > 0.5 ? root.c : [255, 255, 255];
  };
  const ratio = (a, b) => {
    const l1 = lum(a), l2 = lum(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  };
  const out = [];
  for (const el of document.querySelectorAll('main *, header *, footer *')) {
    const text = [...el.childNodes].filter(n => n.nodeType === 3)
      .map(n => n.textContent.trim()).join(' ').trim();
    if (!text) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) < 0.1) continue;
    if (!el.getClientRects().length) continue;
    const col = parse(cs.color);
    if (!col || col.a < 0.5) continue;
    const size = parseFloat(cs.fontSize);
    const weight = parseInt(cs.fontWeight, 10) || 400;
    const large = size >= 24 || (size >= 18.66 && weight >= 600);
    const need = large ? 3 : 4.5;
    const r = ratio(col.c, bgOf(el));
    if (r < need) out.push({ text: text.slice(0, 70), r: Math.round(r * 100) / 100, need,
      size, weight, color: cs.color, bg: 'rgb(' + bgOf(el).join(', ') + ')' });
  }
  return out;
}

(async () => {
  let chromium;
  try { ({ chromium } = require('playwright')); }
  catch { console.error('check-contrast needs Playwright and a browser; skipping is not a pass.'); process.exit(2); }

  const pages = process.argv.slice(2).length
    ? process.argv.slice(2)
    : fs.readdirSync(ROOT).filter(f => f.endsWith('.html')).sort();

  await new Promise(r => server.listen(PORT, '127.0.0.1', r));
  const browser = await chromium.launch({ args: ['--no-sandbox', '--no-proxy-server'] });
  let failures = 0;

  for (const [w, h, label] of [[1280, 900, '1280'], [390, 844, '390']]) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    for (const file of pages) {
      await page.goto(`http://127.0.0.1:${PORT}/${file}`, { waitUntil: 'load' });
      /* The reveal animation starts elements at opacity 0, which would read as
         a skip rather than a pass, so settle before measuring. */
      await page.waitForTimeout(350);
      const bad = await page.evaluate(audit);
      if (!bad.length) continue;
      failures += bad.length;
      console.error(`\n${file} at ${label}px`);
      for (const b of bad) {
        console.error(`  ${b.r}:1 (needs ${b.need}:1)  ${b.size}px/${b.weight}  ` +
          `${b.color} on ${b.bg}\n    ${JSON.stringify(b.text)}`);
      }
    }
    await page.close();
  }

  await browser.close();
  server.close();
  if (failures) {
    console.error(`\nFAIL: ${failures} text run(s) below WCAG AA.`);
    process.exit(1);
  }
  console.log(`OK: ${pages.length} pages, every text run at or above AA, at 1280 and 390.`);
})();
