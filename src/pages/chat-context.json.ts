import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { getCases } from '../lib/cases';
import { COURSES } from '../lib/courses';

/**
 * Retrieval context for the AI Study Assistant (worker/index.ts).
 * Built at deploy time from published cases and the course outlines only:
 * nothing from _raw_data or unpublished drafts ends up here.
 */
export interface ChatDoc {
  id: string;
  kind: 'case' | 'course' | 'unit';
  title: string;
  url: string;
  text: string;
}

const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n).replace(/\s+\S*$/, '')}…` : s);
const plain = (md: string) =>
  md
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export const GET: APIRoute = async () => {
  const docs: ChatDoc[] = [];
  const cases = await getCases();
  const caseName = new Map(cases.map((c) => [c.id, c.data.company]));

  for (const c of cases) {
    const d = c.data;
    docs.push({
      id: `case:${c.id}`,
      kind: 'case',
      title: `Case: ${d.title}`,
      url: `/cases/${c.id}/`,
      text: clip(
        [
          `${d.company} · ${d.industry} · ${d.region}. Programmes: ${d.programs.join(', ')}. Course units: ${d.units.join('; ')}.`,
          `Frameworks: ${d.frameworkLens.join(', ')}.`,
          `Summary: ${d.summary}`,
          `Dilemma: ${d.dilemma}`,
          `Takeaway: ${d.takeaway}`,
          `Discussion questions: ${d.discussionQuestions.join(' ')}`,
          d.adaptedFrom ? `Adapted from: ${d.adaptedFrom}.` : '',
          plain(c.body ?? ''),
        ].join('\n'),
        3200,
      ),
    });
  }

  const academics = await getCollection('academics');
  for (const course of COURSES) {
    const e = academics.find((a) => a.id === course.id);
    if (!e) continue;
    const d = e.data;
    docs.push({
      id: `course:${course.slug}`,
      kind: 'course',
      title: `${course.title} (${d.code})`,
      url: course.href,
      text: clip(
        [
          `${d.level}. ${d.credit ?? ''} ${d.hours ? `${d.hours} teaching hours.` : ''}`,
          d.description,
          d.objectives.length ? `Course objectives: ${d.objectives.join(' ')}` : '',
          `Units: ${d.units.map((u, i) => `${i + 1}. ${u.title}${u.hours ? ` (${u.hours} hrs)` : ''}`).join('; ')}.`,
          d.assessment.length ? `Assessment: ${d.assessment.map((a) => `${a.component} ${a.weight}`).join('; ')}.` : '',
          d.readings.length ? `Readings: ${d.readings.join(' ')}` : '',
          plain(e.body ?? ''),
        ].join('\n'),
        2400,
      ),
    });
    d.units.forEach((u, i) => {
      const linked = u.cases.map((s) => caseName.get(s)).filter(Boolean);
      docs.push({
        id: `unit:${course.slug}:${i + 1}`,
        kind: 'unit',
        title: `${course.short} (${d.code}) · ${u.title}`,
        url: `${course.href}#unit-${i + 1}`,
        text: [
          u.hours ? `${u.hours} teaching hours.` : '',
          u.objectives.length ? `Learning objectives: ${u.objectives.join(' ')}` : '',
          u.topics.length ? `Key topics: ${u.topics.join('; ')}.` : '',
          linked.length ? `Cases for this unit: ${linked.join(', ')}.` : '',
        ]
          .filter(Boolean)
          .join('\n'),
      });
    });
  }

  return new Response(JSON.stringify({ generated: new Date().toISOString(), docs }), {
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
};
