// Copies the mini-cases from _analytics/company_cases_draft/ into src/content/cases/
// and adds the site-level flags `published` and `pendingCourtesyCheck`.
//
// Run with: npm run sync-cases
// - New cases get the defaults below.
// - Existing files in src/content/cases/ KEEP their current `published` and
//   `pendingCourtesyCheck` values, so toggling a flag by hand is never overwritten.
//   Use --reset to re-apply the defaults.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const SRC = '_analytics/company_cases_draft';
const OUT = 'src/content/cases';
const reset = process.argv.includes('--reset');

// Awaiting fact-checks: kept out of production builds and the sitemap.
const AWAITING_FACT_CHECK = new Set([
  'himalayan-distillery-csr', 'worldlink-communications', 'nvidia-ai-platform-strategy',
  'tesla-strategic-management', 'byd-auto-ev-strategy', 'varun-beverages-nepal',
  'nepal-trade-in-services', 'atlanticare-tqm-healthcare',
]);
// Published, but the named people or founders have not yet seen the page.
const COURTESY_CHECK = new Set(['nyef-startup-chair-dilemma', 'joshee-herbs-pitch-deck', 'upaya-city-cargo']);

fs.mkdirSync(OUT, { recursive: true });
let n = 0;
for (const file of fs.readdirSync(SRC).filter((f) => f.endsWith('.md') && f !== 'README.md')) {
  const raw = fs.readFileSync(path.join(SRC, file), 'utf8');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`No frontmatter in ${file}`);
  const data = yaml.load(m[1]);
  const body = m[2].replace(/^\s*# .*\n/, '').trimStart(); // the page renders the title itself
  const slug = data.slug;

  let published = !AWAITING_FACT_CHECK.has(slug);
  let pendingCourtesyCheck = COURTESY_CHECK.has(slug);
  const target = path.join(OUT, file);
  if (!reset && fs.existsSync(target)) {
    const prev = yaml.load(fs.readFileSync(target, 'utf8').match(/^---\n([\s\S]*?)\n---/)[1]);
    if (typeof prev.published === 'boolean') published = prev.published;
    if (typeof prev.pendingCourtesyCheck === 'boolean') pendingCourtesyCheck = prev.pendingCourtesyCheck;
  }
  const { publishReady, ...rest } = data; // publishReady is the analytics-stage flag; the site uses `published`
  const front = { ...rest, published, pendingCourtesyCheck };
  const header =
    '# Site flags: set published: false to hide this case from the live site and sitemap.\n' +
    '# pendingCourtesyCheck: true means the people named have not yet seen the page.\n';
  fs.writeFileSync(target, `---\n${header}${yaml.dump(front, { lineWidth: -1 })}---\n\n${body}`);
  n++;
}
console.log(`Synced ${n} cases into ${OUT}`);
