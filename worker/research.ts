/**
 * Research survey API (Cloudflare D1). Routed from worker/index.ts:
 *   GET  /api/research/active     active theme + completed count
 *   POST /api/research/answer     save 1-3 answers; archives the record when complete
 *   GET  /api/research/insights   anonymous aggregates (hidden below MIN_INSIGHT_N)
 *   GET  /api/research/export     wide CSV for SPSS/R (needs RESEARCH_EXPORT_KEY); &format=codebook for the codebook;
 *                                 &type=simlab for SimLab round snapshots (worker/simlab.ts)
 *   POST /api/research/template   anonymous daily counter for printable templates
 *
 * Nothing identifying is stored: no IP, user agent, name or email. The IP is used only
 * in memory for rate limiting (see rateLimited in index.ts) and is never written to D1.
 * Without the DB binding every route answers 503 and the survey card stays hidden.
 */
import {
  activeTheme, analysisQuestions, cleanAnswer, csvCell, isIneligible, MIN_INSIGHT_N, nepalDay, themeById, UUID_RE,
  type Theme,
} from '../src/lib/research';
import { MISTAKES, STRENGTHS } from '../src/lib/simlab-engine';
import { simlabCsv } from './simlab';

/* Minimal D1 types (no @cloudflare/workers-types dependency). */
interface D1Result<T> { results: T[] }
interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  run(): Promise<unknown>;
}
export interface D1Database {
  prepare(sql: string): D1PreparedStatement;
  batch(statements: D1PreparedStatement[]): Promise<unknown[]>;
}
export interface ResearchEnv {
  DB?: D1Database;
  RESEARCH_EXPORT_KEY?: string;
}

export const TEMPLATE_IDS = ['clean-safe', 'cash-udharo', 'cost-price', 'customer-sales', 'owner-reset'];
const MAX_ANSWERS = 3;
const MAX_BODY = 2_000;

type Json = (body: unknown, status?: number) => Response;

function publicTheme(t: Theme) {
  return {
    themeId: t.themeId,
    title: t.title,
    description: t.description,
    endDate: t.endDate,
    targetSample: t.targetSample,
    scale: t.scale,
    eligibility: t.eligibility,
    questions: t.questions.map(({ id, order, type, construct, text, options }) => ({ id, order, type, construct, text, options })),
  };
}

async function completedCount(db: D1Database, themeId: string): Promise<number> {
  const row = await db.prepare('SELECT COUNT(*) AS n FROM survey_completions WHERE theme_id = ? AND is_complete = 1').bind(themeId).first<{ n: number }>();
  return Number(row?.n ?? 0);
}

function timingSafeEqual(a: string, b: string): boolean {
  const x = new TextEncoder().encode(a);
  const y = new TextEncoder().encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

async function handleActive(env: ResearchEnv & { DB: D1Database }, json: Json) {
  const t = activeTheme();
  if (!t) return json({ active: false });
  return json({ active: true, theme: publicTheme(t), completedCount: await completedCount(env.DB, t.themeId), target: t.targetSample });
}

async function handleAnswer(request: Request, env: ResearchEnv & { DB: D1Database }, json: Json) {
  const text = await request.text();
  if (text.length > MAX_BODY) return json({ error: 'too_large' }, 413);
  let body: { themeId?: unknown; respondentId?: unknown; answers?: unknown };
  try {
    body = JSON.parse(text);
  } catch {
    return json({ error: 'bad_json' }, 400);
  }
  const t = activeTheme();
  if (!t || body.themeId !== t.themeId) return json({ error: 'theme_not_active' }, 409);
  const rid = typeof body.respondentId === 'string' ? body.respondentId.toLowerCase() : '';
  if (!UUID_RE.test(rid)) return json({ error: 'bad_respondent' }, 400);
  if (!Array.isArray(body.answers) || !body.answers.length || body.answers.length > MAX_ANSWERS) return json({ error: 'bad_answers' }, 400);

  const rows: { q: Theme['questions'][number]; value: string }[] = [];
  for (const a of body.answers as { questionId?: unknown; value?: unknown }[]) {
    const q = t.questions.find((x) => x.id === a?.questionId);
    const value = q ? cleanAnswer(q, a.value) : null;
    if (!q || value === null) return json({ error: 'bad_answer', questionId: a?.questionId ?? null }, 400);
    rows.push({ q, value });
  }

  const db = env.DB;
  // Repeat answers to the same item are ignored: the first answer stands.
  await db.batch(
    rows.map(({ q, value }) =>
      db
        .prepare('INSERT INTO survey_responses (theme_id, respondent_id, question_id, construct, response_value) VALUES (?, ?, ?, ?, ?) ON CONFLICT (theme_id, respondent_id, question_id) DO NOTHING')
        .bind(t.themeId, rid, q.id, q.construct, value),
    ),
  );

  const { results } = await db
    .prepare('SELECT question_id, construct, response_value FROM survey_responses WHERE theme_id = ? AND respondent_id = ?')
    .bind(t.themeId, rid)
    .all<{ question_id: string; construct: string; response_value: string }>();
  const answered = new Map(results.map((r) => [r.question_id, r]));
  const ineligible = results.some((r) => isIneligible(t, r.question_id, r.response_value));
  const total = t.questions.length;
  const complete = !ineligible && t.questions.every((q) => answered.has(q.id));
  const record = complete ? Object.fromEntries(t.questions.map((q) => [q.construct, answered.get(q.id)!.response_value])) : null;
  const now = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');

  await db
    .prepare(
      `INSERT INTO survey_completions (theme_id, respondent_id, sector, region, total_items, is_complete, completed_at, full_record_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (theme_id, respondent_id) DO UPDATE SET
         sector = COALESCE(survey_completions.sector, excluded.sector),
         region = COALESCE(survey_completions.region, excluded.region),
         total_items = excluded.total_items,
         is_complete = MAX(survey_completions.is_complete, excluded.is_complete),
         completed_at = COALESCE(survey_completions.completed_at, excluded.completed_at),
         full_record_json = COALESCE(survey_completions.full_record_json, excluded.full_record_json)`,
    )
    .bind(
      t.themeId,
      rid,
      answered.get('sector')?.response_value ?? null,
      answered.get('region')?.response_value ?? null,
      answered.size,
      complete ? 1 : 0,
      complete ? now : null,
      record ? JSON.stringify(record) : null,
    )
    .run();

  return json({
    ok: true,
    answeredIds: [...answered.keys()],
    answeredCount: answered.size,
    total,
    complete,
    ineligible,
    completedCount: complete ? await completedCount(db, t.themeId) : undefined,
  });
}

async function handleInsights(env: ResearchEnv & { DB: D1Database }, url: URL, json: Json) {
  const t = (url.searchParams.get('themeId') && themeById(url.searchParams.get('themeId')!)) || activeTheme();
  if (!t) return json({ active: false });
  const n = await completedCount(env.DB, t.themeId);
  const base = { themeId: t.themeId, title: t.title, completedCount: n, target: t.targetSample, minN: MIN_INSIGHT_N };
  if (n < MIN_INSIGHT_N) return json({ ...base, ready: false });

  // Means are computed only over complete records, so the sample is the same for every item.
  const { results } = await env.DB
    .prepare(
      `SELECT r.construct AS construct, AVG(CAST(r.response_value AS REAL)) AS mean, COUNT(*) AS n
       FROM survey_responses r
       JOIN survey_completions c ON c.theme_id = r.theme_id AND c.respondent_id = r.respondent_id AND c.is_complete = 1
       WHERE r.theme_id = ? GROUP BY r.construct`,
    )
    .bind(t.themeId)
    .all<{ construct: string; mean: number; n: number }>();
  const byConstruct = new Map(results.map((r) => [r.construct, r]));
  const items = analysisQuestions(t)
    .filter((q) => q.type === 'likert_5' && byConstruct.has(q.construct))
    .map((q) => ({ construct: q.construct, label: q.label ?? q.construct, text: q.text, mean: Math.round(byConstruct.get(q.construct)!.mean * 100) / 100, n: byConstruct.get(q.construct)!.n }));
  const painPoints = [...items].sort((a, b) => a.mean - b.mean).slice(0, 3).map(({ construct, label, mean }) => ({ construct, label, mean }));
  return new Response(JSON.stringify({ ...base, ready: true, scale: '1 = strongly disagree, 5 = strongly agree', items, painPoints }), {
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=300', 'x-content-type-options': 'nosniff' },
  });
}

async function handleExport(request: Request, env: ResearchEnv & { DB: D1Database }, url: URL, json: Json) {
  const secret = env.RESEARCH_EXPORT_KEY;
  if (!secret) return json({ error: 'export_not_configured' }, 503);
  const given = url.searchParams.get('key') ?? request.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ?? '';
  if (!timingSafeEqual(given, secret)) return json({ error: 'forbidden' }, 403);

  const headers = (name: string) => ({
    'content-type': 'text/csv; charset=utf-8',
    'content-disposition': `attachment; filename="${name}"`,
    'cache-control': 'no-store',
    'x-robots-tag': 'noindex',
  });

  if (url.searchParams.get('type') === 'simlab') {
    if (url.searchParams.get('format') === 'codebook') {
      const lines = [['variable', 'meaning'].join(',')];
      for (const [k, v] of Object.entries(MISTAKES)) lines.push([`m_${k}`, `Mistake (1 = yes): ${v}`].map(csvCell).join(','));
      for (const [k, v] of Object.entries(STRENGTHS)) lines.push([`s_${k}`, `Strength (1 = yes): ${v}`].map(csvCell).join(','));
      for (const [k, v] of [
        ['respondent_id', 'Anonymous random browser ID (same as Research Pulse)'],
        ['venture_id', 'Anonymous random ID per venture; group rows by it to follow one run'],
        ['round_number', '1 identity, 2 pricing, 3 launch, 4 udharo, 5 people, 6 scale and tax'],
        ['cash_result', 'Cash in hand at the end of the round (NPR)'],
        ['profit_result', 'Profit for the round (NPR); differs from cash because of udharo and drawings'],
        ['trust_score', 'Customer trust at the end of the round (0-100)'],
        ['pN_margin_pct', 'Gross margin of product N before packaging (%)'],
        ['pN_ref_price / pN_ref_cost', 'Market reference price and cost the engine started from'],
      ]) lines.push([k, v].map(csvCell).join(','));
      return new Response('\ufeff' + lines.join('\r\n') + '\r\n', { headers: headers('bizlab-simlab-codebook.csv') });
    }
    return new Response(await simlabCsv(env.DB, csvCell), { headers: headers(`bizlab-simlab-runs-${nepalDay()}.csv`) });
  }

  const t = themeById(url.searchParams.get('themeId') ?? '') ?? activeTheme();
  if (!t) return json({ error: 'unknown_theme' }, 404);

  if (url.searchParams.get('format') === 'codebook') {
    const lines = [['variable', 'question_id', 'type', 'question_text', 'value_labels'].join(',')];
    lines.push(['respondent_id', '', 'id', 'Anonymous random ID made in the browser', ''].map(csvCell).join(','));
    lines.push(['completed_at', '', 'datetime', 'UTC time the record became complete', ''].map(csvCell).join(','));
    for (const q of t.questions) {
      const labels = q.type === 'likert_5' ? Object.entries(t.scale ?? {}).map(([k, v]) => `${k}=${v}`).join('; ') : (q.options ?? []).map((o) => `${o.code}=${o.label}`).join('; ');
      lines.push([q.construct, q.id, q.type, q.text, labels].map(csvCell).join(','));
    }
    return new Response('\ufeff' + lines.join('\r\n') + '\r\n', { headers: headers(`bizlab-${t.themeId}-codebook.csv`) });
  }

  const { results } = await env.DB
    .prepare('SELECT respondent_id, sector, region, completed_at, full_record_json FROM survey_completions WHERE theme_id = ? AND is_complete = 1 ORDER BY completed_at')
    .bind(t.themeId)
    .all<{ respondent_id: string; sector: string | null; region: string | null; completed_at: string; full_record_json: string }>();
  const constructs = analysisQuestions(t).map((q) => q.construct);
  const lines = [['respondent_id', 'sector', 'region', 'completed_at', ...constructs].join(',')];
  for (const r of results) {
    let rec: Record<string, string> = {};
    try {
      rec = JSON.parse(r.full_record_json);
    } catch {
      /* keep empty cells */
    }
    lines.push([r.respondent_id, r.sector, r.region, r.completed_at, ...constructs.map((c) => rec[c] ?? '')].map(csvCell).join(','));
  }
  return new Response(lines.join('\r\n') + '\r\n', { headers: headers(`bizlab-${t.themeId}-${nepalDay()}.csv`) });
}

async function handleTemplate(request: Request, env: ResearchEnv & { DB: D1Database }, json: Json) {
  let id = '';
  try {
    id = String(((await request.json()) as { templateId?: unknown }).templateId ?? '');
  } catch {
    return json({ error: 'bad_json' }, 400);
  }
  if (!TEMPLATE_IDS.includes(id)) return json({ error: 'unknown_template' }, 400);
  await env.DB
    .prepare('INSERT INTO template_usage (template_id, day, uses) VALUES (?, ?, 1) ON CONFLICT (template_id, day) DO UPDATE SET uses = uses + 1')
    .bind(id, nepalDay())
    .run();
  return json({ ok: true });
}

export async function handleResearch(
  request: Request,
  env: ResearchEnv,
  url: URL,
  helpers: { json: Json; foreign: boolean; limited: () => boolean },
): Promise<Response> {
  const { json } = helpers;
  const route = url.pathname.replace(/^\/api\/research\/?/, '').replace(/\/$/, '');
  const writes = route === 'answer' || route === 'template';
  if (writes && request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
  if (!writes && request.method !== 'GET') return json({ error: 'method_not_allowed' }, 405);
  if (writes && helpers.foreign) return json({ error: 'forbidden' }, 403);
  if (helpers.limited()) return json({ error: 'rate_limited' }, 429);
  if (!env.DB) return json({ error: 'research_offline' }, 503);
  const e = env as ResearchEnv & { DB: D1Database };
  try {
    if (route === 'active') return await handleActive(e, json);
    if (route === 'answer') return await handleAnswer(request, e, json);
    if (route === 'insights') return await handleInsights(e, url, json);
    if (route === 'export') return await handleExport(request, e, url, json);
    if (route === 'template') return await handleTemplate(request, e, json);
    return json({ error: 'not_found' }, 404);
  } catch (err) {
    console.error(`research: ${err instanceof Error ? err.message : String(err)}`);
    return json({ error: 'server_error' }, 500);
  }
}
