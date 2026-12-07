/* llms.txt — a plain-language map of this site for anything reading it to
   answer a question rather than to crawl it.

   Why generate rather than hand-write: a hand-kept list of 87 pages drifts
   within a month, and the failure is silent — the file keeps serving an old
   description of a page that has changed. Titles and descriptions are lifted
   from the built HTML, so the file cannot disagree with the pages. A slug
   listed here that does not exist stops the build rather than being skipped.

   It is deliberately NOT every page. llms.txt is a summary; dumping all 87 is
   the sitemap again, and a sitemap is already served. Pick what a person would
   be sent to.

   Nothing here promises a citation. No assistant is obliged to read this file
   and none will name Sevenam because it exists — see /ai-search-optimisation,
   which says exactly that. It is worth keeping because writing down plainly
   what this business does is useful whoever reads it. */

const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

const SUMMARY =
  'Meta advertising systems and marketing automation for Australian ecommerce brands. ' +
  'Sydney-based, working wherever the auction runs. The account is read overnight and the ' +
  "day's decisions arrive at 7am in writing, with the numbers behind each one, for you to approve.";

const CONTEXT = [
  'The system is installed on your own Business Manager and handed over — it is not a retainer that holds your accounts.',
  'Fees are priced to the work and quoted after the account is read, so no figure is published on the site.',
  'Contact is one four-field form at /apply. There is no phone number and no calendar booking.',
];

const GROUPS = [
  ['Start here', ['', 'paid-ads', 'system', 'install', 'pricing', 'apply']],
  ['Services', ['services', 'ai-automation', 'ai-consultant', 'marketing-automation', 'ai-search-optimisation', 'social-media-automation',
                'ad-creative', 'tiktok-shop-australia', 'tiktok-ads-agency', 'adwords-agency', 'google-ads-consultant', 'email-marketing-agency', 'facebook-ads-agency', 'meta-ads-agency',
                'ecommerce-facebook-ads-agency', 'performance-marketing-agency']],
  ['Free tools', ['tools', 'agency-fee', 'creative-cost', 'meta-ad-library', 'what-is-roas']],
  ['Guides', ['learn', 'what-are-meta-ads', 'glossary', 'meta-ads-mcp',
              'gst-on-facebook-advertising', 'facebook-ads-cost-australia',
              'what-facebook-ads-agencies-charge']],
  ['About', ['about', 'growth']],
];

const read = (slug) => {
  const file = path.join(ROOT, (slug || 'index') + '.html');
  if (!fs.existsSync(file)) throw new Error(`llms.txt lists /${slug}, which is not a page`);
  const html = fs.readFileSync(file, 'utf8');
  const t = html.match(/<title>([^<]*)<\/title>/);
  const d = html.match(/<meta name="description" content="([^"]*)"/);
  if (!t || !d) throw new Error(`/${slug} has no title or description for llms.txt`);
  const decode = (s) => s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  return {
    /* The suffix is for a search result, not for a list that already says whose
       site this is. */
    title: decode(t[1]).replace(/\s*\|\s*Sevenam\s*$/, ''),
    description: decode(d[1]),
  };
};

function build() {
  const out = ['# Sevenam', '', '> ' + SUMMARY, ''];
  out.push(...CONTEXT.map((l) => l + '\n'));
  for (const [heading, slugs] of GROUPS) {
    out.push('## ' + heading, '');
    for (const slug of slugs) {
      const { title, description } = read(slug);
      out.push(`- [${title}](https://sevenam.com.au/${slug}): ${description}`);
    }
    out.push('');
  }
  const text = out.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
  fs.writeFileSync(path.join(ROOT, 'llms.txt'), text);
  return GROUPS.reduce((n, [, s]) => n + s.length, 0);
}

module.exports = { build, GROUPS };
if (require.main === module) console.log(`llms.txt — ${build()} pages listed`);
