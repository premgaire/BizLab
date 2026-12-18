import { getCollection, type CollectionEntry } from 'astro:content';
export type Insight = CollectionEntry<'insights'>;
export const insightSlug = (i: Insight) => i.id.split('/').pop()!;
export const insightUrl = (i: Insight) => `/insights/${i.data.kind === 'video' ? 'videos' : 'articles'}/${insightSlug(i)}/`;
/** Drafts are visible in `astro dev` only. */
export async function getInsights(kind?: 'article' | 'video'): Promise<Insight[]> {
  const all = await getCollection('insights', (i) => (!kind || i.data.kind === kind) && (!import.meta.env.PROD || !i.data.draft));
  return all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}
export const fmtDate = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
/** Turn a YouTube watch/short URL into an embed URL; other platforms fall back to a link. */
export function youtubeEmbed(url?: string): string | undefined {
  if (!url) return;
  const m = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([\w-]{11})/);
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}` : undefined;
}
