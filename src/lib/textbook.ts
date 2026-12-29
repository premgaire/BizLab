/**
 * Helpers for multi-page course textbooks (src/content/textbooks/<course route slug>/).
 * Used by src/pages/academics/courses/[slug].astro (landing + table of contents) and
 * src/pages/academics/courses/[slug]/[page].astro (reading pages with TextbookLayout).
 */
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { COURSES, routeSlug, type CourseLink } from './courses';

export type TextbookPage = CollectionEntry<'textbookPages'>;
export interface TextbookUnit {
  n: number;
  /** "Unit 1", or "Front matter" / "Appendices" for pages outside the syllabus units. */
  label: string;
  title: string;
  anchor: string;
  pages: TextbookPage[];
  hours?: number;
  topics: string[];
  cases: string[];
  tools: string[];
  inSyllabus: boolean;
}
export interface Textbook {
  course: CourseLink;
  slug: string;
  entry: CollectionEntry<'academics'>;
  pages: TextbookPage[];
  units: TextbookUnit[];
}

export const pageHref = (p: TextbookPage) => `/academics/courses/${p.data.course}/${p.data.slug}/`;
export const readMinutes = (words: number) => Math.max(1, Math.round(words / 200));

const cleanUnitTitle = (t: string) => t.replace(/^(Unit|Chapter)\s+[\dIVX]+(\s*\([^)]*\))?:\s*/i, '');

export async function getTextbook(slug: string): Promise<Textbook | undefined> {
  const course = COURSES.find((c) => c.textbook && routeSlug(c) === slug);
  if (!course) return undefined;
  const entry = (await getEntry('academics', course.id))!;
  const pages = (await getCollection('textbookPages', (p) => p.data.course === slug)).sort((a, b) => a.data.order - b.data.order);
  const byUnit = new Map<number, TextbookPage[]>();
  for (const p of pages) byUnit.set(p.data.unit, [...(byUnit.get(p.data.unit) ?? []), p]);
  const syllabusUnits = entry.data.units;
  const nums = [...new Set([...byUnit.keys(), ...syllabusUnits.map((_, i) => i + 1)])].sort((a, b) => a - b);
  const units: TextbookUnit[] = nums.map((n) => {
    const su = n >= 1 ? syllabusUnits[n - 1] : undefined;
    const ps = byUnit.get(n) ?? [];
    const inSyllabus = !!su;
    const extra = inSyllabus && ps.length === 0 && (su?.links.length ?? 0) > 0;
    const label = n === 0 ? 'Front matter' : extra ? `Unit ${n} · Additional resource` : inSyllabus ? `Unit ${n}` : 'Appendices';
    const title = su ? cleanUnitTitle(su.title) : ps[0]?.data.unitTitle ?? '';
    return {
      n,
      label,
      title,
      anchor: n === 0 ? 'front-matter' : inSyllabus ? `unit-${n}` : 'appendices',
      pages: ps,
      hours: su?.hours,
      topics: su?.topics ?? [],
      cases: su?.cases ?? [],
      tools: su?.tools ?? [],
      inSyllabus,
    };
  });
  return { course, slug, entry, pages, units };
}

export async function getAllTextbooks(): Promise<Textbook[]> {
  const out: Textbook[] = [];
  for (const c of COURSES.filter((c) => c.textbook)) {
    const tb = await getTextbook(routeSlug(c));
    if (tb && tb.pages.length) out.push(tb);
  }
  return out;
}

/**
 * Meta description for a textbook page: the first real paragraph of its body (not a heading,
 * list, table, code block, quote or "after studying this chapter" line), stripped of Markdown
 * and cut at a word boundary. Falls back to `fallback` when the page opens with no prose.
 */
export function pageDescription(body: string, fallback: string, courseCode: string): string {
  const MAX = 158;
  const plain = (s: string) =>
    s
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/<[^>]+>/g, '')
      .replace(/[*_`]+/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  const paragraphs = body.replace(/```[\s\S]*?```/g, '').split(/\n\s*\n/);
  const para = paragraphs
    .map((p) => p.trim())
    .find((p) => p && !/^(#|[-*+] |\d+\.\s|\||>|!\[|<|:::)/.test(p) && !/^(after studying|by the end of|in this (chapter|unit|page))/i.test(plain(p)) && plain(p).length >= 90);
  if (!para) return fallback;
  const text = plain(para);
  const suffix = ` (${courseCode.split(' + ')[0]})`;
  const room = MAX - suffix.length;
  if (text.length <= room) return text + suffix;
  const cut = text.slice(0, room - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:.–-]+$/, '')}…${suffix}`;
}

/**
 * Cross-links from BizLab textbook pages to the matching chapter of the BHM entrepreneurship
 * textbook (bhm.premgaire.com.np, same author). Only URLs Google Search Console shows as live
 * and indexed (December 2026). Keyed by "<course slug>/<page slug>".
 */
const BHM = 'https://bhm.premgaire.com.np';
export const BHM_RELATED: Record<string, { title: string; href: string }[]> = {
  'entrepreneurship-innovation-bba/opportunity-recognition': [{ title: 'Opportunity recognition in hospitality and tourism', href: `${BHM}/chapter-4/opportunity-recognition/` }],
  'entrepreneurship-innovation-bba/seven-sources-of-innovation': [{ title: 'Common sources of new venture ideas', href: `${BHM}/chapter-4/common-sources-of-new-venture-ideas/` }],
  'entrepreneurship-innovation-bba/creativity-invention-innovation': [
    { title: 'Creativity, innovation and entrepreneurship', href: `${BHM}/chapter-4/creativity-innovation-and-entrepreneurship/` },
    { title: 'The creativity process', href: `${BHM}/chapter-4/creativity-process/` },
  ],
  'entrepreneurship-innovation-bba/brainstorming': [
    { title: 'Methods of generating ideas and solving problems', href: `${BHM}/chapter-4/methods-of-generating-ideas-and-solving-problems/` },
    { title: 'Barriers to creative thinking', href: `${BHM}/chapter-4/barriers-to-creative-thinking/` },
  ],
  'entrepreneurship-innovation-bba/scamper-mind-mapping': [{ title: 'Methods of generating ideas and solving problems', href: `${BHM}/chapter-4/methods-of-generating-ideas-and-solving-problems/` }],
  'entrepreneurship-innovation-bba/legal-forms-of-business': [{ title: 'Business registration process in Nepal', href: `${BHM}/chapter-6/business-registration-process-in-nepal/` }],
  'entrepreneurship-innovation-bba/choosing-a-legal-form': [{ title: 'Business registration process in Nepal', href: `${BHM}/chapter-6/business-registration-process-in-nepal/` }],
  'entrepreneurship-innovation-bba/business-model-canvas': [{ title: 'The Business Model Canvas for hospitality ventures', href: `${BHM}/chapter-7/business-model-canvas/` }],
  'entrepreneurship-innovation-bba/social-and-corporate-entrepreneurship': [{ title: 'Corporate entrepreneurship', href: `${BHM}/chapter-2/corporate-entrepreneurship/` }],
  'entrepreneurship-innovation-bba/economic-development': [{ title: 'Role of entrepreneurship in the economic development of Nepal', href: `${BHM}/chapter-1/role-of-entrepreneurship-in-economic-development-of-nepal/` }],
  'entrepreneurship-innovation-bba/entrepreneurship-in-nepal': [{ title: 'Nature and development of entrepreneurship', href: `${BHM}/chapter-1/nature-and-development-of-entrepreneurship/` }],
};
