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
