/**
 * Comeback Lab: shared types, answer frames, the rule-based writing checks and the
 * localStorage helpers. Safe to import in the browser (no Node APIs).
 */

export type FrameId = 'short' | 'long' | 'peel' | 'terms' | 'case';

export interface Choice { prompt: string; frame: FrameId; marks?: number }
export interface WritingTask {
  frame: FrameId;
  prompt: string;
  targetWords: [number, number];
  marks?: number;
  terms?: string[];
  choices?: Choice[];
}
export interface ModelAnswer {
  question: string;
  weak: string;
  strong: { heading?: string; text: string }[];
  notes: string[];
  caseLink?: { label: string; href: string };
}
export interface Day {
  day: number;
  title: string;
  goal: string;
  estimatedMinutes: number;
  steps: string[];
  links: { label: string; href: string }[];
  writingTask: WritingTask;
  selfCheck: string[];
  encouragement: string;
  model?: ModelAnswer;
  /** Short title for the browser tab and search results (keep the full page title under 60 characters). */
  seoTitle?: string;
  /** A short worked example of today's technique, on a different term or question from the writing task. */
  example?: WorkedExample;
}
export interface WorkedExample {
  heading: string;
  prompt: string;
  body: string[];
  why: string;
  caseLink?: { label: string; href: string };
}
export interface Plan {
  id: string;
  code: string;
  title: string;
  programme: string;
  courseHref: string;
  blurb: string;
  units: { n: number; title: string }[];
  readiness: string[];
  days: Day[];
  /** Optional address for the "Email my work to my teacher" helper; the site's contact email if left out. */
  teacherEmail?: string;
}
export interface Term { term: string; unit: number; def: string; example: string; ne?: string }

export const dayPath = (course: string, day: number) => `/comeback/${course}/day-${String(day).padStart(2, '0')}/`;

/* -------------------------------------------------------------------- frames */

export interface BoxDef { id: string; label: string; help: string; starters: string[]; rows: number }

const S = {
  define: ['refers to', 'is defined as', 'means', 'According to', 'In simple words,'],
  feature: ['One important feature is', 'For example, in Nepal,', 'For instance,', 'This means that'],
  close: ['In short,', 'This shows that', 'Therefore,'],
  intro: ['refers to', 'is defined as', 'According to', 'There are several', 'This answer explains'],
  point: ['Firstly,', 'Secondly,', 'Another point is that', 'This means that', 'As a result,'],
  example: ['For example, in Nepal,', 'For instance,', 'A good example is', 'This can be seen in'],
  conclusion: ['In conclusion,', 'Therefore,', 'To sum up,', 'This shows that'],
  explain: ['This means that', 'This is because', 'As a result,', 'In other words,'],
  link: ['This shows that', 'Therefore,', 'For this reason,', 'Overall,'],
  term: ['means', 'refers to', 'For example,', 'This is important because'],
  problem: ['The main problem is', 'This is a problem because', 'The case shows that'],
  opportunity: ['The opportunity is', 'The business could', 'This could help because'],
  lesson: ['The lesson is that', 'Entrepreneurs can learn that', 'This shows that'],
};

export const FRAME_NAMES: Record<FrameId, string> = {
  short: 'Short answer (2 marks)',
  long: 'Long answer (7 marks)',
  peel: 'PEEL paragraph',
  terms: 'Key terms in sentences',
  case: 'Case: problem, opportunity, lesson',
};

export function framesFor(frame: FrameId, terms: string[] = []): BoxDef[] {
  switch (frame) {
    case 'short':
      return [
        { id: 'definition', label: 'Definition', help: 'Say what the term means in one clear sentence.', starters: S.define, rows: 3 },
        { id: 'feature', label: 'One feature or example', help: 'Add one feature, difference or example. A Nepali example is best.', starters: S.feature, rows: 3 },
        { id: 'closing', label: 'Closing sentence', help: 'Sum up the answer in one short sentence.', starters: S.close, rows: 2 },
      ];
    case 'long':
      return [
        { id: 'intro', label: 'Introduction with a definition', help: 'Define the main term and say what the answer will cover (2–3 sentences).', starters: S.intro, rows: 4 },
        { id: 'example', label: 'Nepali example', help: 'Show one point in a real Nepali setting: a company, a case or a local business.', starters: S.example, rows: 3 },
        { id: 'conclusion', label: 'Conclusion', help: 'Answer the question directly and sum up in 2 sentences.', starters: S.conclusion, rows: 3 },
      ];
    case 'peel':
      return [
        { id: 'point', label: 'Point', help: 'State your main point in one clear sentence.', starters: ['I agree that', 'I believe that', 'The main point is that'], rows: 2 },
        { id: 'explain', label: 'Explain', help: 'Explain why the point is true in one or two sentences.', starters: S.explain, rows: 3 },
        { id: 'example', label: 'Example', help: 'Give a real or realistic example, ideally from Nepal.', starters: S.example, rows: 3 },
        { id: 'link', label: 'Link', help: 'Link back to the statement or question in one sentence.', starters: S.link, rows: 2 },
      ];
    case 'case':
      return [
        { id: 'problem', label: 'The problem', help: 'What is the main problem or challenge? Use a fact from the case.', starters: S.problem, rows: 4 },
        { id: 'opportunity', label: 'The opportunity', help: 'What could the business do, and why might it work?', starters: S.opportunity, rows: 4 },
        { id: 'lesson', label: 'The lesson', help: 'What can other entrepreneurs learn? Link it to a course idea.', starters: S.lesson, rows: 3 },
      ];
    case 'terms':
      return terms.map((t, i) => ({
        id: `t${i}`,
        label: t,
        help: `Sentence 1: what “${t}” means. Sentence 2: an example or why it matters.`,
        starters: S.term,
        rows: 3,
      }));
  }
}

export const POINT_STARTERS = S.point;
export const MIN_POINTS = 4;
export const MAX_POINTS = 6;

/* --------------------------------------------------------- draft & preview */

export interface Draft { boxes: Record<string, string>; points: { heading: string; text: string }[] }
export interface Block { heading?: string; text: string }

export function emptyDraft(frame: FrameId): Draft {
  return { boxes: {}, points: frame === 'long' ? Array.from({ length: MIN_POINTS }, () => ({ heading: '', text: '' })) : [] };
}

const clean = (s: string) => s.replace(/\s+/g, ' ').trim();

/** The draft as answer blocks, in exam order. */
export function assemble(frame: FrameId, d: Draft, boxes: BoxDef[]): Block[] {
  const b = (id: string) => clean(d.boxes[id] ?? '');
  switch (frame) {
    case 'short':
    case 'peel': {
      const text = boxes.map((x) => b(x.id)).filter(Boolean).join(' ');
      return text ? [{ text }] : [];
    }
    case 'long': {
      const out: Block[] = [];
      if (b('intro')) out.push({ text: b('intro') });
      d.points.forEach((p, i) => {
        const h = clean(p.heading);
        const t = clean(p.text);
        if (h || t) out.push({ heading: `${i + 1}. ${h || 'Point'}`, text: t });
      });
      if (b('example')) out.push({ heading: 'Example', text: b('example') });
      if (b('conclusion')) out.push({ heading: 'Conclusion', text: b('conclusion') });
      return out;
    }
    case 'case':
    case 'terms':
      return boxes.filter((x) => b(x.id)).map((x) => ({ heading: x.label, text: b(x.id) }));
  }
}

export const blocksToText = (blocks: Block[]) => blocks.map((x) => (x.heading ? `${x.heading}\n${x.text}` : x.text)).join('\n\n').trim();
export const countWords = (s: string) => (s.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) ?? []).length;

/* ------------------------------------------------------------ writing tips */

export interface Tip { kind: 'good' | 'tip'; text: string }

const EXAMPLE = /\b(for example|for instance|such as|e\.g\.|example|nepal|nepali|nepalese|kathmandu|pokhara|chitwan|bharatpur|butwal|lalitpur|biratnagar|esewa|daraz|tootle|khalti|fonepay|pathao|f1soft|jimbu|sirubari)\b/i;
const short = (s: string, n = 8) => {
  const w = s.split(/\s+/);
  return w.length > n ? `${w.slice(0, n).join(' ')}…` : s;
};

/** Sentences of one box: split on . ? ! and on line breaks. */
export function sentencesOf(text: string): string[] {
  return text
    .split(/\n+/)
    .flatMap((line) => line.split(/(?<=[.!?])\s+(?=\S)/))
    .map((s) => s.trim())
    .filter((s) => countWords(s) >= 2);
}

export function writingTips(frame: FrameId, d: Draft, boxes: BoxDef[], target: [number, number]): { tips: Tip[]; words: number } {
  const tips: Tip[] = [];
  const parts: { label: string; text: string }[] = boxes.map((x) => ({ label: x.label, text: d.boxes[x.id] ?? '' }));
  if (frame === 'long') d.points.forEach((p, i) => parts.splice(1 + i, 0, { label: `Point ${i + 1}`, text: [p.heading, p.text].filter(Boolean).join('. ') }));
  const all = parts.map((p) => p.text).join('\n');
  const words = countWords(all);
  if (words === 0) return { tips: [{ kind: 'tip', text: 'Start with any box. One sentence is a good beginning.' }], words };

  const empty = parts.filter((p) => !p.text.trim());
  if (empty.length) tips.push({ kind: 'tip', text: `${empty.length === 1 ? `The “${empty[0].label}” box is` : `${empty.length} boxes are`} still empty. Even one sentence there will help.` });

  let lower = 0, noStop = 0, long = 0;
  for (const p of parts) {
    const sents = sentencesOf(p.text);
    for (const s of sents) {
      if (/^[a-z]/.test(s) && lower++ === 0) tips.push({ kind: 'tip', text: `Start each sentence with a capital letter: “${short(s)}”` });
      const n = countWords(s);
      if (n > 35 && long++ === 0) tips.push({ kind: 'tip', text: `This sentence has ${n} words: “${short(s)}” Try splitting this into two sentences.` });
    }
    const last = p.text.trim();
    if (last && !/[.!?]["”’)]?$/.test(last) && noStop++ === 0) tips.push({ kind: 'tip', text: `End each sentence with a full stop. Check the end of “${p.label}”.` });
  }
  if (/(^|[\s(])i([\s',’]|$)/.test(all)) tips.push({ kind: 'tip', text: 'Write “I” as a capital letter.' });

  const needsExample = frame !== 'terms';
  const hasExample = EXAMPLE.test(all) || (frame === 'long' && !!d.boxes.example?.trim()) || (frame === 'peel' && !!d.boxes.example?.trim());
  if (needsExample && !hasExample) tips.push({ kind: 'tip', text: 'No example yet. Add one, for instance: “For example, in Nepal, …”' });

  const [min, max] = target;
  if (words < min) tips.push({ kind: 'tip', text: `${words} words so far. Aim for about ${min}–${max}. ${frame === 'long' ? 'Add a point or more detail to a point.' : 'Add a little more detail.'}` });
  else if (words > Math.round(max * 1.3)) tips.push({ kind: 'tip', text: `${words} words: more than you need (about ${min}–${max}). Cut anything you have said twice.` });
  else tips.push({ kind: 'good', text: `Good length: ${words} words (target ${min}–${max}).` });

  if (!lower && !noStop && !long && words >= 10) tips.push({ kind: 'good', text: 'Your sentences are complete and clear. Well done.' });
  if (needsExample && hasExample) tips.push({ kind: 'good', text: 'You included an example.' });
  return { tips, words };
}

/* ---------------------------------------------------------------- storage */

/** localStorage that never throws: the lab works (without saving) when storage is blocked. */
export const store = {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key: string, value: unknown): boolean {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },
  remove(key: string) {
    try {
      localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  },
};

export interface Progress { done: Record<string, string>; readiness: { before?: number[]; after?: number[] } }
export const progressKey = (course: string) => `bizlab:comeback:${course}:progress`;
export const draftKey = (course: string, day: string | number, choice = 0) => `bizlab:comeback:${course}:draft:${day}:${choice}`;
export const loadProgress = (course: string): Progress => {
  const p = store.get<Partial<Progress>>(progressKey(course), {});
  return { done: p.done ?? {}, readiness: p.readiness ?? {} };
};
export const saveProgress = (course: string, p: Progress) => store.set(progressKey(course), p);

export const localDate = (d = new Date()) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};
const shift = (date: string, days: number) => {
  const d = new Date(`${date}T12:00:00`);
  d.setDate(d.getDate() + days);
  return localDate(d);
};

/** Consecutive calendar days with at least one completed day, ending today or yesterday. */
export function streakOf(p: Progress, today = localDate()): number {
  const dates = new Set(Object.values(p.done));
  let cursor = dates.has(today) ? today : shift(today, -1);
  let n = 0;
  while (dates.has(cursor)) {
    n++;
    cursor = shift(cursor, -1);
  }
  return n;
}

export function summary(p: Progress, total: number, today = localDate()) {
  const doneDays = Object.keys(p.done).map(Number).filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const next = Array.from({ length: total }, (_, i) => i + 1).find((n) => !p.done[n]) ?? null;
  const last = Object.values(p.done).sort().at(-1) ?? null;
  const missed = !!last && next !== null && last < shift(today, -1);
  return { doneCount: doneDays.length, next, streak: streakOf(p, today), missed, finished: next === null, started: doneDays.length > 0 };
}
