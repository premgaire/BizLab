/**
 * BizLab XP & badges: a zero-login progress layer kept in localStorage under `bizlab_xp`.
 *
 * Tweak point values in REWARDS, ranks in RANKS, badges in BADGES and missions in MISSIONS.
 * Every award has an eventId stored in completedIds, so the same chapter, case or day pays once.
 * Repeatable tools (CaseDeck, SimLab, SME-Meter, PitchReady, Daily Challenge) use a dated id,
 * so they pay at most once per day.
 * All storage access is wrapped in try/catch; without storage, progress lasts for the visit only.
 */

export const XP_KEY = 'bizlab_xp';
export const XP_EVENT = 'bizlab:xp-earned';
export const WEEKLY_GOAL = 100;

/** Points for each action. Change these to rebalance the whole site. */
export const REWARDS = {
  textbookPage: 15,
  caseComplete: 20,
  caseDeckDrill: 25, // drill with at least 80% correct, once a day
  ideaBankSave: 10,
  ideaBankCanvas: 10,
  canvasDraft: 40, // Lean Canvas or Business Model Canvas at least 60% filled, once per canvas
  simLabRun: 50, // SimLab Classic run, once a day
  simLabRound: 30, // each Startup Journey round, once per round per day
  smeMeter: 40,
  pitchReady: 50,
  comebackDay: 30,
  comebackFinish: 150,
  dailyChallenge: 15,
  researchComplete: 30, // all items of the active research theme answered
} as const;

export const RANKS = [
  { level: 1, name: 'Observer', min: 0 },
  { level: 2, name: 'Analyst', min: 100 },
  { level: 3, name: 'Strategist', min: 300 },
  { level: 4, name: 'Founder', min: 600 },
  { level: 5, name: 'Venture Partner', min: 1000 },
] as const;

export interface XpState {
  totalXp: number;
  weeklyXp: number;
  weekKey: string;
  completedIds: string[];
  badges: string[];
  lastEarnedAt: number | null;
  /** Repeatable activity counters, e.g. drills finished at any score. */
  counts: Record<string, number>;
}

type Check = (s: XpState) => boolean;
const has = (prefix: string): Check => (s) => s.completedIds.some((id) => id.startsWith(prefix));
const countOf = (prefix: string, n: number): Check => (s) => s.completedIds.filter((id) => id.startsWith(prefix)).length >= n;

export const BADGES: { id: string; label: string; icon: string; how: string; test: Check }[] = [
  { id: 'chapter-finisher', label: 'Chapter Finisher', icon: '📖', how: 'Read 3 textbook pages to the end', test: countOf('textbook:', 3) },
  { id: 'case-decoder', label: 'Case Decoder', icon: '🔍', how: 'Mark 5 cases complete', test: countOf('case:', 5) },
  { id: 'quick-recall', label: 'Quick Recall', icon: '⚡', how: 'Finish 3 CaseDeck drills', test: (s) => (s.counts.drills ?? 0) >= 3 },
  { id: 'problem-hunter', label: 'Problem Hunter', icon: '🎯', how: 'Take an IdeaBank problem to a Lean Canvas', test: has('ideabank:canvas:') },
  { id: 'architect', label: 'Architect', icon: '📐', how: 'Save a canvas draft', test: has('canvas-draft:') },
  { id: 'decision-maker', label: 'Decision Maker', icon: '🎲', how: 'Finish a SimLab run', test: has('simlab:') },
  { id: 'first-profit', label: 'First Profit', icon: '💰', how: 'Make a profit in a SimLab round', test: has('journey-profit') },
  { id: 'survived-udharo', label: 'Survived Udharo', icon: '🧾', how: 'Take the Round 4 order and keep cash above zero', test: has('journey-udharo') },
  { id: 'simlab-graduate', label: 'SimLab Graduate', icon: '🎓', how: 'Finish all six SimLab rounds', test: has('journey-graduate') },
  { id: 'business-doctor', label: 'Business Doctor', icon: '🩺', how: 'Complete an SME-Meter check', test: has('sme:') },
  { id: 'pitch-ready', label: 'Pitch Ready', icon: '🎤', how: 'Score 75+ on PitchReady', test: has('pitch75') },
  { id: 'comeback-finisher', label: 'Comeback Finisher', icon: '🏁', how: 'Complete Day 14 of the Comeback Lab', test: has('comeback-finish:') },
  { id: 'research-contributor', label: 'Research Contributor', icon: '🔬', how: 'Complete a BizLab Research Pulse survey', test: has('research:') },
  { id: 'streak-keeper', label: 'Streak Keeper', icon: '🔥', how: 'Keep a 3-day Daily Challenge streak', test: has('streak:3') },
];

export const MISSIONS: {
  id: string;
  title: string;
  minutes: number;
  xp: number;
  blurb: string;
  steps: { label: string; href: string; test: Check }[];
}[] = [
  {
    id: 'unit-warmup',
    title: 'The Unit Warmup',
    minutes: 15,
    xp: 50,
    blurb: 'Read, recall, then spot a real problem.',
    steps: [
      { label: 'Read one MGT 115 sub-chapter to the end', href: '/academics/courses/entrepreneurship-innovation-bba/#contents', test: has('textbook:entrepreneurship-innovation-bba/') },
      { label: 'Score 4/5 or better on a CaseDeck drill', href: '/toolkit/casedeck/?deck=entrepreneurship&mode=drill', test: has('drill:') },
      { label: 'Save one IdeaBank problem', href: '/toolkit/ideabank/', test: has('ideabank:save:') },
    ],
  },
  {
    id: 'case-to-canvas',
    title: 'The Case-to-Canvas Sprint',
    minutes: 30,
    xp: 60,
    blurb: 'Turn a Nepali founder story into your own business model.',
    steps: [
      {
        label: 'Read eSewa, Tootle or Jimbu Thakali and mark it complete',
        href: '/cases/esewa-f1soft-biswas-dhakal/',
        test: (s) => ['case:esewa-f1soft-biswas-dhakal', 'case:tootle-ride-sharing', 'case:jimbu-thakali-goes-global'].some((id) => s.completedIds.includes(id)),
      },
      { label: 'Draft a Lean Canvas (fill at least 6 boxes)', href: '/toolkit/canvas/#lean-canvas', test: has('canvas-draft:lean-canvas') },
    ],
  },
  {
    id: 'boss-battle',
    title: 'Exam / Pitch Boss Battle',
    minutes: 25,
    xp: 90,
    blurb: 'Run a venture, then defend it to an investor.',
    steps: [
      { label: 'Finish one SimLab run', href: '/toolkit/simlab/', test: has('simlab:') },
      { label: 'Get a PitchReady review', href: '/toolkit/pitchready/', test: has('pitchready:') },
    ],
  },
];

/* ------------------------------------------------------------------ state */

export function weekKey(d = new Date()): string {
  // ISO 8601 week: Thursday decides the year.
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const yearStart = Date.UTC(t.getUTCFullYear(), 0, 1);
  const week = Math.ceil(((t.getTime() - yearStart) / 86_400_000 + 1) / 7);
  return `${t.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

export function localDay(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

const empty = (): XpState => ({ totalXp: 0, weeklyXp: 0, weekKey: weekKey(), completedIds: [], badges: [], lastEarnedAt: null, counts: {} });

// In-memory copy, so awards still de-duplicate within a visit when storage is blocked.
let memory: XpState | null = null;

export function loadXp(): XpState {
  let s: XpState = memory ?? empty();
  try {
    const raw = localStorage.getItem(XP_KEY);
    if (raw) {
      const v = JSON.parse(raw) as Partial<XpState>;
      s = {
        totalXp: Math.max(0, Number(v.totalXp) || 0),
        weeklyXp: Math.max(0, Number(v.weeklyXp) || 0),
        weekKey: typeof v.weekKey === 'string' ? v.weekKey : weekKey(),
        completedIds: Array.isArray(v.completedIds) ? v.completedIds.filter((x) => typeof x === 'string') : [],
        badges: Array.isArray(v.badges) ? v.badges.filter((x) => typeof x === 'string') : [],
        lastEarnedAt: typeof v.lastEarnedAt === 'number' ? v.lastEarnedAt : null,
        counts: v.counts && typeof v.counts === 'object' ? v.counts : {},
      };
    }
  } catch {
    /* storage unavailable or corrupt: use the in-memory copy */
  }
  if (s.weekKey !== weekKey()) {
    s.weekKey = weekKey();
    s.weeklyXp = 0;
  }
  memory = s;
  return s;
}

function saveXp(s: XpState) {
  memory = s;
  try {
    localStorage.setItem(XP_KEY, JSON.stringify(s));
  } catch {
    /* storage unavailable: progress lasts for this visit */
  }
}

export interface XpEventDetail { xp: number; label: string; badge?: string; total: number }

function emit(detail: XpEventDetail) {
  try {
    window.dispatchEvent(new CustomEvent<XpEventDetail>(XP_EVENT, { detail }));
  } catch {
    /* non-browser context */
  }
}

/** Unlock any badges and pay any missions whose conditions are now met. */
function settle(s: XpState) {
  for (const b of BADGES) {
    if (!s.badges.includes(b.id) && b.test(s)) {
      s.badges.push(b.id);
      emit({ xp: 0, label: b.label, badge: b.id, total: s.totalXp });
    }
  }
  for (const m of MISSIONS) {
    const id = `mission:${m.id}`;
    if (!s.completedIds.includes(id) && m.steps.every((st) => st.test(s))) {
      s.completedIds.push(id);
      s.totalXp += m.xp;
      s.weeklyXp += m.xp;
      emit({ xp: m.xp, label: `Mission complete: ${m.title}`, total: s.totalXp });
    }
  }
}

/**
 * Award XP once per eventId. Returns false if it was already earned.
 * Pass xp 0 to record a milestone (for badges or missions) without points.
 */
export function award(eventId: string, xp: number, label: string): boolean {
  const s = loadXp();
  if (s.completedIds.includes(eventId)) return false;
  s.completedIds.push(eventId);
  if (xp > 0) {
    s.totalXp += xp;
    s.weeklyXp += xp;
    s.lastEarnedAt = Date.now();
    emit({ xp, label, total: s.totalXp });
  }
  settle(s);
  saveXp(s);
  return true;
}

/** Count a repeatable activity (no XP), then re-check badges. */
export function bump(counter: string) {
  const s = loadXp();
  s.counts[counter] = (s.counts[counter] ?? 0) + 1;
  settle(s);
  saveXp(s);
}

export const isDone = (eventId: string) => loadXp().completedIds.includes(eventId);

export function rankOf(totalXp: number) {
  let i = 0;
  while (i < RANKS.length - 1 && totalXp >= RANKS[i + 1].min) i++;
  const r = RANKS[i];
  const next = RANKS[i + 1];
  const pct = next ? Math.round(((totalXp - r.min) / (next.min - r.min)) * 100) : 100;
  return { ...r, next, pct, toNext: next ? next.min - totalXp : 0 };
}
