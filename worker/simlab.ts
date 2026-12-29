/**
 * SimLab research API (Cloudflare D1, table simlab_runs from migrations/0002_simlab_research.sql).
 *   POST /api/simlab/record   one anonymous snapshot per completed round (first attempt stands)
 * The CSV export lives in worker/research.ts: GET /api/research/export?type=simlab&key=…
 *
 * Every field is validated against the engine's own lists; nothing identifying is stored.
 */
import { CATEGORY_IDS, CHANNEL_IDS, ENGINE_VERSION, MISTAKE_TAGS, ROUNDS, STRENGTH_TAGS } from '../src/lib/simlab-engine';
import { UUID_RE } from '../src/lib/research';
import type { D1Database } from './research';

type Json = (body: unknown, status?: number) => Response;
const MAX_BODY = 4_000;
const int = (x: unknown, lo: number, hi: number): number | null =>
  typeof x === 'number' && Number.isFinite(x) ? Math.round(Math.min(hi, Math.max(lo, x))) : null;
const tags = (x: unknown, allowed: readonly string[]): string[] | null =>
  Array.isArray(x) && x.length <= 20 && x.every((t) => typeof t === 'string' && allowed.includes(t)) ? [...new Set(x as string[])] : null;

/** Keep only known decision fields, as numbers, booleans or short enums. */
function cleanDecisions(raw: unknown): Record<string, unknown> | null {
  if (!raw || typeof raw !== 'object') return null;
  const d = raw as Record<string, unknown>;
  const oneOf = (v: unknown, xs: string[]) => (typeof v === 'string' && xs.includes(v) ? v : null);
  const products = Array.isArray(d.products)
    ? d.products.slice(0, 3).map((p) => {
        const q = (p ?? {}) as Record<string, unknown>;
        return { cost: int(q.cost, 0, 10_000_000), price: int(q.price, 0, 10_000_000), ref: int(q.ref, 0, 10_000_000), refCost: int(q.refCost, 0, 10_000_000) };
      })
    : [];
  if (products.some((p) => Object.values(p).some((v) => v === null))) return null;
  const budgetIn = (d.budget ?? {}) as Record<string, unknown>;
  const budget = Object.fromEntries(CHANNEL_IDS.map((c) => [c, int(budgetIn[c], 0, 10_000_000) ?? 0]));
  return {
    tier: oneOf(d.tier, ['basic', 'standard', 'premium']),
    products,
    budget,
    udharo: oneOf(d.udharo, ['decline', 'advance', 'credit']),
    khata: d.khata === true,
    sop: d.sop === true,
    safety: d.safety === true,
    ownerDraw: d.ownerDraw === true,
    scale: oneOf(d.scale, ['raise', 'informal', 'vat']),
    idea: typeof d.idea === 'string' && /^[a-z0-9-]{1,40}$/.test(d.idea) ? d.idea : null,
  };
}

async function record(request: Request, db: D1Database, json: Json) {
  const text = await request.text();
  if (text.length > MAX_BODY) return json({ error: 'too_large' }, 413);
  let b: Record<string, unknown>;
  try {
    b = JSON.parse(text);
  } catch {
    return json({ error: 'bad_json' }, 400);
  }
  const rid = typeof b.respondentId === 'string' ? b.respondentId.toLowerCase() : '';
  const vid = typeof b.ventureId === 'string' ? b.ventureId.toLowerCase() : '';
  if (!UUID_RE.test(rid) || !UUID_RE.test(vid)) return json({ error: 'bad_id' }, 400);
  const sector = typeof b.sector === 'string' && (CATEGORY_IDS as string[]).includes(b.sector) ? b.sector : null;
  const round = int(b.round, 1, ROUNDS);
  const cash = int(b.cash, -1e9, 1e9);
  const profit = int(b.profit, -1e9, 1e9);
  const trust = int(b.trust, 0, 100);
  const engine = int(b.engine, 1, 99) ?? ENGINE_VERSION;
  const mistakes = tags(b.mistakes, MISTAKE_TAGS);
  const strengths = tags(b.strengths, STRENGTH_TAGS);
  const decisions = cleanDecisions(b.decisions);
  if (!sector || round === null || cash === null || profit === null || trust === null || !mistakes || !strengths || !decisions) return json({ error: 'bad_record' }, 400);

  await db
    .prepare(
      `INSERT INTO simlab_runs (respondent_id, venture_id, engine_version, venture_sector, round_number, decisions_json, cash_result, profit_result, trust_score, mistake_tags, strength_tags)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (venture_id, round_number) DO NOTHING`,
    )
    .bind(rid, vid, engine, sector, round, JSON.stringify(decisions), cash, profit, trust, JSON.stringify(mistakes), JSON.stringify(strengths))
    .run();
  return json({ ok: true });
}

export async function handleSimlab(
  request: Request,
  env: { DB?: D1Database },
  url: URL,
  helpers: { json: Json; foreign: boolean; limited: () => boolean },
): Promise<Response> {
  const { json } = helpers;
  const route = url.pathname.replace(/^\/api\/simlab\/?/, '').replace(/\/$/, '');
  if (route !== 'record') return json({ error: 'not_found' }, 404);
  if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
  if (helpers.foreign) return json({ error: 'forbidden' }, 403);
  if (helpers.limited()) return json({ error: 'rate_limited' }, 429);
  if (!env.DB) return json({ error: 'research_offline' }, 503);
  try {
    return await record(request, env.DB, json);
  } catch (err) {
    console.error(`simlab: ${err instanceof Error ? err.message : String(err)}`);
    return json({ error: 'server_error' }, 500);
  }
}

/* ------------------------------------------------------------------ export (used by research.ts) */

interface Row {
  id: number; respondent_id: string; venture_id: string; engine_version: number; venture_sector: string; round_number: number;
  decisions_json: string; cash_result: number; profit_result: number; trust_score: number; mistake_tags: string; strength_tags: string; completed_at: string;
}

/** Wide CSV: one row per venture-round, one 0/1 column per mistake and strength tag, decisions flattened. */
export async function simlabCsv(db: D1Database, csvCell: (v: unknown) => string): Promise<string> {
  const { results } = await db.prepare('SELECT * FROM simlab_runs ORDER BY completed_at, id').all<Row>();
  const dHead = [
    'tier', 'udharo', 'khata', 'sop', 'safety', 'owner_draw', 'scale', 'idea',
    ...[1, 2, 3].flatMap((i) => [`p${i}_cost`, `p${i}_price`, `p${i}_ref_price`, `p${i}_ref_cost`, `p${i}_margin_pct`]),
    ...CHANNEL_IDS.map((c) => `budget_${c}`),
  ];
  const head = [
    'id', 'respondent_id', 'venture_id', 'engine_version', 'venture_sector', 'round_number', 'completed_at', 'cash_result', 'profit_result', 'trust_score',
    'mistake_count', 'strength_count', ...MISTAKE_TAGS.map((t) => `m_${t}`), ...STRENGTH_TAGS.map((t) => `s_${t}`), ...dHead, 'mistake_tags', 'strength_tags',
  ];
  const parse = <T>(s: string, fallback: T): T => {
    try {
      return JSON.parse(s) as T;
    } catch {
      return fallback;
    }
  };
  const lines = [head.join(',')];
  for (const r of results) {
    const m = parse<string[]>(r.mistake_tags, []);
    const s = parse<string[]>(r.strength_tags, []);
    const d = parse<Record<string, unknown>>(r.decisions_json, {});
    const products = (Array.isArray(d.products) ? d.products : []) as Record<string, number>[];
    const budget = (d.budget ?? {}) as Record<string, number>;
    const b01 = (x: unknown) => (x === true ? 1 : x === false ? 0 : '');
    const dVals = [
      d.tier ?? '', d.udharo ?? '', b01(d.khata), b01(d.sop), b01(d.safety), b01(d.ownerDraw), d.scale ?? '', d.idea ?? '',
      ...[0, 1, 2].flatMap((i) => {
        const p = products[i];
        return p ? [p.cost, p.price, p.ref, p.refCost, p.price > 0 ? Math.round(((p.price - p.cost) / p.price) * 1000) / 10 : ''] : ['', '', '', '', ''];
      }),
      ...CHANNEL_IDS.map((c) => budget[c] ?? ''),
    ];
    lines.push(
      [
        r.id, r.respondent_id, r.venture_id, r.engine_version, r.venture_sector, r.round_number, r.completed_at, r.cash_result, r.profit_result, r.trust_score,
        m.length, s.length, ...MISTAKE_TAGS.map((t) => (m.includes(t) ? 1 : 0)), ...STRENGTH_TAGS.map((t) => (s.includes(t) ? 1 : 0)), ...dVals, m.join(' '), s.join(' '),
      ].map(csvCell).join(','),
    );
  }
  return lines.join('\r\n') + '\r\n';
}
