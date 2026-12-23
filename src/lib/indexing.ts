/**
 * Listing pages with fewer than this many published items are kept out of search (noindex) and out of
 * the sitemap, so near-empty pages don't count against the site. They return automatically once
 * enough items are published. astro.config.mjs applies the same rule to the sitemap: keep the two in step.
 */
export const MIN_LISTING_ITEMS = 3;
