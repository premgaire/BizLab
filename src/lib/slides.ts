/**
 * Projector slides (src/content/slides/<course>/unit-<n>.json). Used by /slides/, the slide pages,
 * the academics hub and TextbookLayout's "Open Projector Slides" link.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { COURSES } from './courses';

export type SlideSet = CollectionEntry<'slides'>;
export type Slide = SlideSet['data']['slides'][number];

export const slidesHref = (s: SlideSet) => `/slides/${s.data.course}/unit-${s.data.unit}/`;

export async function getSlideSets(): Promise<SlideSet[]> {
  const all = await getCollection('slides');
  for (const s of all) {
    if (!COURSES.some((c) => c.id === s.data.courseId)) throw new Error(`slides ${s.id}: unknown courseId "${s.data.courseId}"`);
  }
  const order = (s: SlideSet) => COURSES.findIndex((c) => c.id === s.data.courseId);
  return all.sort((a, b) => order(a) - order(b) || a.data.unit - b.data.unit);
}

/** Slides for one unit of a course (academics entry id), if they exist. */
export async function slidesFor(courseId: string, unit: number): Promise<SlideSet | undefined> {
  return (await getSlideSets()).find((s) => s.data.courseId === courseId && s.data.unit === unit);
}

/** Escape text and turn **bold** into <strong>. */
export function inline(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}

/** Plain text of a slide's heading, for the overview grid and the speaker notes. */
export const slideTitle = (s: Slide) => ('title' in s && s.title ? s.title : 'text' in s ? s.text : '').replace(/\*\*/g, '');
