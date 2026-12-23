/**
 * Retention hooks: browser-only helpers on localStorage. No login, no network, no personal data.
 * Every read and write is wrapped in try/catch: with storage blocked (private mode, full disk)
 * the site works and simply forgets between visits.
 *
 * Keys
 *   bizlab_last_visited  { title, url, category, timestamp }        Resume bar (homepage)
 *   bizlab_read_pages    { [courseSlug]: pageId[] }                  Textbook progress
 *   bizlab_bookmarks     Bookmark[]                                  Saved drawer
 *   bizlab_challenge     { last, streak, answers: { [date]: n } }    Daily challenge streak
 *   bizlab_target_date   { date: 'YYYY-MM-DD', label }               "X days left"
 *   bizlab_results       { [tool]: { text, url, at } }               Latest tool results (Saved drawer)
 */

export const KEYS = {
  last: 'bizlab_last_visited',
  read: 'bizlab_read_pages',
  bookmarks: 'bizlab_bookmarks',
  challenge: 'bizlab_challenge',
  target: 'bizlab_target_date',
  results: 'bizlab_results',
} as const;

/** Fired on window whenever a retention value changes, so badges and lists repaint. */
export const CHANGE_EVENT = 'bizlab:retention';

export function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw == null) return fallback;
    const v = JSON.parse(raw);
    return v ?? fallback;
  } catch {
    return fallback;
  }
}

export function write(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: key }));
    return true;
  } catch {
    return false;
  }
}

export function remove(key: string) {
  try {
    localStorage.removeItem(key);
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: key }));
  } catch {
    /* ignore */
  }
}

/** Local calendar date, YYYY-MM-DD. */
export function today(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
export function dayNumber(date: string): number {
  const [y, m, d] = date.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86_400_000);
}

/* ----------------------------------------------------------------- last visited */

export type Category = 'Textbook' | 'Comeback Lab' | 'Toolkit';
export interface LastVisited { title: string; url: string; category: Category; timestamp: number }

const TOOL_NAMES: Record<string, string> = {
  simlab: 'SimLab',
  'sme-meter': 'SME-Meter',
  ideabank: 'IdeaBank',
  pitchready: 'PitchReady',
  casedeck: 'CaseDeck',
  canvas: 'Canvas Builder',
  'entrepreneurial-self-assessment': 'Entrepreneurial Self-Assessment',
};

/** Which pages count as "where you left off", read from the URL and the page's h1. */
export function classify(path: string, h1: string): Omit<LastVisited, 'timestamp'> | null {
  const clean = (s: string) => s.replace(/\s+/g, ' ').trim().slice(0, 120);
  let m = path.match(/^\/academics\/courses\/[^/]+\/[^/]+\/$/);
  if (m && h1) return { title: clean(h1), url: path, category: 'Textbook' };
  m = path.match(/^\/comeback\/[^/]+\/day-(\d\d)\/$/);
  if (m && h1) return { title: `Day ${Number(m[1])}: ${clean(h1)}`, url: path, category: 'Comeback Lab' };
  m = path.match(/^\/toolkit\/([^/]+)\/$/);
  if (m && TOOL_NAMES[m[1]]) return { title: TOOL_NAMES[m[1]], url: path, category: 'Toolkit' };
  return null;
}

/* -------------------------------------------------------------------- bookmarks */

export type BookmarkKind = 'Case' | 'Page' | 'Idea';
export interface Bookmark { url: string; title: string; kind: BookmarkKind; savedAt: number }
export const MAX_BOOKMARKS = 100;

export const bookmarks = (): Bookmark[] => {
  const list = read<Bookmark[]>(KEYS.bookmarks, []);
  return Array.isArray(list) ? list.filter((b) => b && typeof b.url === 'string' && b.url.startsWith('/')) : [];
};
export const isBookmarked = (url: string) => bookmarks().some((b) => b.url === url);
export function toggleBookmark(b: Omit<Bookmark, 'savedAt'>): boolean {
  const list = bookmarks();
  const i = list.findIndex((x) => x.url === b.url);
  if (i >= 0) {
    list.splice(i, 1);
    write(KEYS.bookmarks, list);
    return false;
  }
  list.unshift({ ...b, title: b.title.slice(0, 140), savedAt: Date.now() });
  write(KEYS.bookmarks, list.slice(0, MAX_BOOKMARKS));
  return true;
}

/* ------------------------------------------------------------- textbook progress */

export function readPages(course: string): string[] {
  const all = read<Record<string, string[]>>(KEYS.read, {});
  return Array.isArray(all[course]) ? all[course] : [];
}
export function markRead(course: string, pageId: string) {
  const all = read<Record<string, string[]>>(KEYS.read, {});
  const list = Array.isArray(all[course]) ? all[course] : [];
  if (list.includes(pageId)) return;
  all[course] = [...list, pageId];
  write(KEYS.read, all);
}

/* --------------------------------------------------------------- daily challenge */

export interface ChallengeState { last?: string; streak: number; answers: Record<string, number> }
export function challengeState(): ChallengeState {
  const s = read<ChallengeState>(KEYS.challenge, { streak: 0, answers: {} });
  return { last: s.last, streak: Number(s.streak) || 0, answers: s.answers && typeof s.answers === 'object' ? s.answers : {} };
}
/** The streak as it stands today: it lapses once a whole day has been missed. */
export function liveStreak(s = challengeState(), now = today()): number {
  if (!s.last) return 0;
  return dayNumber(now) - dayNumber(s.last) <= 1 ? s.streak : 0;
}
export function recordChallenge(choice: number, now = today()): ChallengeState {
  const s = challengeState();
  if (s.answers[now] === undefined) {
    const gap = s.last ? dayNumber(now) - dayNumber(s.last) : 99;
    s.streak = gap === 0 ? s.streak : gap === 1 ? s.streak + 1 : 1;
    s.last = now;
    s.answers[now] = choice;
    // Keep two weeks of answers, enough to restore today's card.
    for (const d of Object.keys(s.answers)) if (dayNumber(now) - dayNumber(d) > 14) delete s.answers[d];
    write(KEYS.challenge, s);
  }
  return s;
}

/* ------------------------------------------------------------------ target date */

export interface Target { date: string; label: string }
export function target(): Target | null {
  const t = read<Target | null>(KEYS.target, null);
  return t && /^\d{4}-\d\d-\d\d$/.test(t.date) ? t : null;
}
export const daysLeft = (t: Target, now = today()) => dayNumber(t.date) - dayNumber(now);

/* ---------------------------------------------------------------------- results */

export interface Result { text: string; url: string; at: number }
export function saveResult(tool: string, text: string, url: string) {
  const all = read<Record<string, Result>>(KEYS.results, {});
  all[tool] = { text: text.slice(0, 160), url, at: Date.now() };
  write(KEYS.results, all);
}
export const results = () => read<Record<string, Result>>(KEYS.results, {});

/* ------------------------------------------------------------------------ copy */

/** Copy text, with a fallback for older phone browsers. */
export async function copyText(text: string): Promise<boolean> {
  try {
    // Some browsers leave writeText pending behind a permission prompt: give up after 1.5 s.
    await Promise.race([
      navigator.clipboard.writeText(text),
      new Promise((_, reject) => setTimeout(() => reject(new Error('clipboard timeout')), 1500)),
    ]);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      document.body.append(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

export const SITE_ORIGIN = 'https://biz.premgaire.com.np';
