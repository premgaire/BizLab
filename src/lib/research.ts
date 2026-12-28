/**
 * Research survey themes: shared by the site (MicroSurveyCard, /toolkit/sme-reset/) and the Worker (worker/research.ts).
 * Edit themes in src/data/research/themes.json. Pure functions only: no DOM, no storage.
 */
import data from '../data/research/themes.json';

export type QuestionType = 'likert_5' | 'single_choice' | 'short_context';
export interface Option { code: number; label: string }
export interface Question {
  id: string;
  order: number;
  type: QuestionType;
  construct: string;
  text: string;
  label?: string;
  options?: Option[];
}
export interface Theme {
  themeId: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  targetSample: number;
  status: 'active' | 'completed' | 'upcoming';
  eligibility?: { questionId: string; excludeCodes: number[] };
  scale?: Record<string, string>;
  questions: Question[];
}

export const THEMES = (data.themes as unknown as Theme[]).map((t) => ({ ...t, questions: [...t.questions].sort((a, b) => a.order - b.order) }));
export const CONTEXT_CONSTRUCTS = ['sector', 'region'];
export const MIN_INSIGHT_N = 10; // aggregates are hidden below this many complete records
export const SHORT_MAX = 80;

/** Nepal date (UTC+5:45) as YYYY-MM-DD, so themes switch at local midnight. */
export function nepalDay(d = new Date()): string {
  return new Date(d.getTime() + (5 * 60 + 45) * 60_000).toISOString().slice(0, 10);
}

export function activeTheme(now = new Date(), themes: Theme[] = THEMES): Theme | null {
  const day = nepalDay(now);
  return themes.find((t) => t.status === 'active' && t.startDate <= day && day <= t.endDate) ?? null;
}

export const themeById = (id: string) => THEMES.find((t) => t.themeId === id) ?? null;

/** Returns the stored value, or null if the answer is not valid for this question. */
export function cleanAnswer(q: Question, raw: unknown): string | null {
  if (q.type === 'likert_5') {
    const n = Number(raw);
    return Number.isInteger(n) && n >= 1 && n <= 5 ? String(n) : null;
  }
  if (q.type === 'single_choice') {
    const n = Number(raw);
    return Number.isInteger(n) && q.options?.some((o) => o.code === n) ? String(n) : null;
  }
  if (typeof raw !== 'string') return null;
  // Short context: plain text only, no line breaks or control characters.
  const s = raw.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, SHORT_MAX);
  return s ? s : null;
}

export function isIneligible(theme: Theme, questionId: string, value: string): boolean {
  const e = theme.eligibility;
  return !!e && e.questionId === questionId && e.excludeCodes.includes(Number(value));
}

/** Analysis constructs: everything except the context tags, in question order. */
export const analysisQuestions = (t: Theme) => t.questions.filter((q) => !CONTEXT_CONSTRUCTS.includes(q.construct));

/** CSV cell: quoted when needed, and guarded against spreadsheet formula injection. */
export function csvCell(v: unknown): string {
  let s = v == null ? '' : String(v);
  if (/^[=+\-@\t\r]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
