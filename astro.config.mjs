// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';

// Keep near-empty listing pages and print-only utilities out of the sitemap (they also carry noindex).
// Same threshold as src/lib/indexing.ts.
const MIN_LISTING_ITEMS = 3;
/** @param {string} dir */
const publishedInsights = (dir) => {
  try {
    return fs.readdirSync(`src/content/insights/${dir}`).filter((f) => /\.mdx?$/.test(f) && !/^draft:\s*true\s*$/m.test(fs.readFileSync(`src/content/insights/${dir}/${f}`, 'utf8'))).length;
  } catch {
    return 0;
  }
};
const articles = publishedInsights('articles');
/** Units with projector slides (src/content/slides/<course>/unit-<n>.json). */
const slideSets = (() => {
  try {
    return fs.readdirSync('src/content/slides', { recursive: true }).filter((f) => String(f).endsWith('.json')).length;
  } catch {
    return 0;
  }
})();
const videos = publishedInsights('videos');
const excluded = [
  /\/404/,
  /\/comeback\/[^/]+\/tracker\/$/,
  /\/academics\/courses\/$/, // duplicate of /academics/
  ...(articles < MIN_LISTING_ITEMS ? [/\/insights\/articles\/$/] : []),
  ...(videos < MIN_LISTING_ITEMS ? [/\/insights\/videos\/$/] : []),
  ...(articles + videos < MIN_LISTING_ITEMS ? [/\/insights\/$/] : []),
  ...(slideSets < MIN_LISTING_ITEMS ? [/\/slides\/$/] : []),
];

export default defineConfig({
  site: 'https://biz.premgaire.com.np',
  trailingSlash: 'always',
  integrations: [sitemap({ filter: (page) => !excluded.some((re) => re.test(page)) })],
  vite: { plugins: [tailwindcss()] },
});
