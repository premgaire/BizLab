/**
 * BizLab Worker: serves the static site from ./dist and one API route,
 * POST /api/chat, for the AI Study Assistant (src/components/ChatWidget.astro).
 *
 * Static files are served by Cloudflare before this script runs, so the Worker
 * only sees /api/chat and requests that match no file.
 *
 * Environment (Cloudflare dashboard → Workers & Pages → bizlab → Settings → Variables and Secrets):
 *   GEMINI_API_KEY  secret, required for AI answers. Without it the route still
 *                   answers, with links to the most relevant BizLab pages.
 *   GEMINI_MODEL    optional text variable. Default: gemini-flash-latest.
 * See CHATBOT_SETUP.md.
 */

interface AssetsBinding {
  fetch(input: Request | string | URL, init?: RequestInit): Promise<Response>;
}
interface Env {
  ASSETS: AssetsBinding;
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
}
interface ChatDoc {
  id: string;
  kind: 'case' | 'course' | 'unit';
  title: string;
  url: string;
  text: string;
}
interface IndexedDoc extends ChatDoc {
  titleTerms: Set<string>;
  termCounts: Map<string, number>;
  bigrams: Set<string>;
}
interface Turn {
  role: 'user' | 'model';
  text: string;
}

/**
 * Stage 7 URL move. public/_redirects does the same job at the asset layer; this fallback covers
 * any request for an old URL that reaches the Worker (old paths match no static file).
 */
const MBA = '/academics/courses/entrepreneurship-innovation-mba/';
const BBA = '/academics/courses/entrepreneurship-innovation-bba/';
const MBA_UNITS: Record<string, string> = {
  'unit-1': 'entrepreneurship-overview/',
  'unit-2': 'meaning-of-innovation/',
  'unit-3': 'startup-vs-new-business/',
  'unit-4': 'startup-challenges-overview/',
};
function legacyRedirect(path: string): string | null {
  const m = path.match(/^\/academics\/(mba|bba)(?:\/(.*))?$/);
  if (!m) return null;
  const rest = (m[2] ?? '').replace(/\/$/, '');
  if (m[1] === 'mba') return MBA + (MBA_UNITS[rest] ?? (rest ? rest + '/' : ''));
  return BBA + (rest ? rest + '/' : '');
}

/**
 * Fastest first. Each model is tried in turn when the one before it is busy, slow or unavailable;
 * GEMINI_MODEL (dashboard variable), if set, goes first.
 */
const MODELS = ['gemini-2.5-flash-lite', 'gemini-2.5-flash', 'gemini-3.5-flash-lite'];
const DEFAULT_MODEL = MODELS[0];
const MODEL_TIMEOUT_MS = 7_000; // per model
const TOTAL_TIMEOUT_MS = 16_000; // all models together; the widget gives up at 20 s
const MAX_OUTPUT_TOKENS = 420; // about 300 words at most: short classroom answers
const MAX_PAGE_CONTEXT = 2_000; // characters of the page the student is reading
const MAX_QUESTION = 600;
const MAX_BODY = 12_000;
const MAX_HISTORY = 6;
const RATE_LIMIT = 12; // requests per IP per minute, per Worker instance (best effort)

const SYSTEM_PROMPT = `You are the BizLab AI Study Assistant on biz.premgaire.com.np, a business education portal from Nepal edited by Prem Nath Gaire (Boston International College, Pokhara University).
You help students with: MBA and BBA Entrepreneurship & Innovation, Business Environment of Nepal, Strategic Management, Business & Society, Society & Politics, and Operations Management, plus the BizLab mini-cases.

Rules:
- Be concise: about 60 to 180 words unless the student asks for more. Use short paragraphs or bullet points.
- With each question you get the page the student is reading (when there is one) and a compact index of BizLab courses, units and cases. Use the page first. When a case or unit in the index fits, name it so the student can open it. If neither covers the question, answer from general management knowledge and say so in one short phrase.
- For exam-style questions, give a clear structure and the key points the student should develop in their own words.
- Prefer Nepali examples where the context has them.
- Never invent statistics, dates, laws, quotes or case facts. If unsure, say so.
- Politely decline requests unrelated to business studies. Never ask for personal information.
- Format with simple Markdown only: **bold** and "- " bullet lists. No headings, tables or links.`;

const STOP = new Set(
  'the a an and or of to in on for with by is are was were be been it its this that these those what which who whom how why when where do does did can could should would will shall may might i me my we our you your they their he she his her them as at from into about than then there here not no yes if so but also any all some more most very just get give explain tell describe define meaning difference between example examples please bizlab'.split(' '),
);

function stem(w: string) {
  return w.replace(/(ations?|ings?|ments?|ness|ities|ity|ies|ied|ed|es|s)$/, '') || w;
}
function terms(text: string): string[] {
  return (text.toLowerCase().normalize('NFKD').match(/[a-z0-9]+/g) ?? [])
    .filter((w) => w.length > 2 && !STOP.has(w))
    .map(stem);
}

function bigramsOf(seq: string[]): Set<string> {
  const out = new Set<string>();
  for (let i = 1; i < seq.length; i++) out.add(`${seq[i - 1]} ${seq[i]}`);
  return out;
}

let INDEX: IndexedDoc[] | null = null;
let COMPACT = ''; // one line per course and case, built at deploy time

async function loadIndex(env: Env, origin: string): Promise<IndexedDoc[]> {
  if (INDEX) return INDEX;
  const res = await env.ASSETS.fetch(new URL('/chat-context.json', origin));
  if (!res.ok) return [];
  const data = (await res.json()) as { docs: ChatDoc[]; index?: string };
  COMPACT = data.index ?? '';
  INDEX = data.docs.map((d) => {
    const termCounts = new Map<string, number>();
    const seq = terms(`${d.title} ${d.text}`);
    for (const t of seq) termCounts.set(t, (termCounts.get(t) ?? 0) + 1);
    return { ...d, titleTerms: new Set(terms(d.title)), termCounts, bigrams: bigramsOf(seq) };
  });
  return INDEX;
}

function retrieve(index: IndexedDoc[], query: string, page: string, k = 6): IndexedDoc[] {
  const seq = terms(query);
  const q = [...new Set(seq)];
  if (q.length === 0) return [];
  const qBigrams = [...bigramsOf(seq)];
  const df = new Map<string, number>();
  for (const t of q) df.set(t, index.filter((d) => d.termCounts.has(t)).length);
  const n = index.length || 1;
  return index
    .map((d) => {
      let score = 0;
      for (const t of q) {
        const tf = d.termCounts.get(t) ?? 0;
        if (!tf) continue;
        const idf = Math.log(1 + n / (1 + (df.get(t) ?? 0)));
        score += idf * (1 + Math.log(tf)) + (d.titleTerms.has(t) ? 2 * idf : 0);
      }
      // Phrases matter: "build measure learn" should beat three separate hits.
      for (const b of qBigrams) if (d.bigrams.has(b)) score += 4;
      if (score > 0 && page && page !== '/' && d.url.split('#')[0] === page) score *= 1.5;
      return { d, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
    .map((x) => x.d);
}

const hits = new Map<string, number[]>();
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5_000) hits.clear();
  return recent.length > RATE_LIMIT;
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
    },
  });
}

function sourcesOf(docs: ChatDoc[], max = 3) {
  return docs.slice(0, max).map((d) => ({ title: d.title, url: d.url }));
}

function cleanHistory(raw: unknown): Turn[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (t): t is Turn =>
        !!t && typeof t === 'object' && (t.role === 'user' || t.role === 'model') && typeof t.text === 'string',
    )
    .slice(-MAX_HISTORY)
    .map((t) => ({ role: t.role, text: t.text.slice(0, 1_500) }))
    .filter((t, i, arr) => !(i === 0 && t.role === 'model') && !(i > 0 && arr[i - 1].role === t.role));
}

/** The key as a usable value: stray spaces or line breaks from pasting are dropped, blank counts as missing. */
function geminiKey(env: Env): string {
  return typeof env.GEMINI_API_KEY === 'string' ? env.GEMINI_API_KEY.trim() : '';
}

/** An error whose code is safe to show publicly. */
class ChatError extends Error {
  constructor(code: string, readonly tried: string[] = []) {
    super(code);
  }
}

/** Google's error enums, e.g. "_INVALID_ARGUMENT_API_KEY_INVALID". Free text is ignored. */
async function googleReason(res: Response): Promise<string> {
  try {
    const { error } = (await res.json()) as { error?: { status?: unknown; details?: { reason?: unknown }[] } };
    return [error?.status, error?.details?.find((d) => d.reason)?.reason]
      .filter((v): v is string => typeof v === 'string' && /^[A-Z_]{3,60}$/.test(v))
      .map((v) => `_${v}`)
      .join('');
  } catch {
    return '';
  }
}

/** Thinking off where a model allows it (2.5 models: budget 0), else the lowest level it accepts. */
function thinkingFor(model: string) {
  if (/^gemini-2\.5-/.test(model)) return { thinkingBudget: 0 };
  return { thinkingLevel: /lite/.test(model) ? 'minimal' : 'low' };
}

/** Try the models in order until one answers or the time runs out. */
async function askGemini(env: Env, key: string, question: string, history: Turn[], page: PageContext) {
  const override = (env.GEMINI_MODEL || '').trim();
  const models = override ? [override, ...MODELS.filter((m) => m !== override)] : MODELS;
  const deadline = Date.now() + TOTAL_TIMEOUT_MS;
  let last: unknown;
  const tried: string[] = []; // "model:code" for each model that failed, codes only
  for (const model of models) {
    const left = deadline - Date.now();
    if (left < 1_500) break;
    try {
      return { model, tried, answer: await askModel(model, key, question, history, page, Math.min(MODEL_TIMEOUT_MS, left)) };
    } catch (e) {
      last = e;
      tried.push(`${model}:${failCode(e)}`);
      // A refused key is refused for every model, so trying the next one would not help.
      if (e instanceof ChatError && /^gemini_40[13]|API_KEY/.test(e.message)) throw new ChatError(e.message, tried);
    }
  }
  throw new ChatError(last ? failCode(last) : 'gemini_timeout', tried);
}

function failCode(e: unknown): string {
  if (e instanceof ChatError) return e.message;
  return e instanceof Error && e.name === 'TimeoutError' ? 'gemini_timeout' : 'request_failed';
}

interface PageContext { title: string; url: string; text: string }

async function askModel(model: string, key: string, question: string, history: Turn[], page: PageContext, timeout: number): Promise<string> {
  const parts = [
    page.text ? `Page the student is reading: ${page.title} (${page.url})\n${page.text}` : '',
    COMPACT ? `BizLab index:\n${COMPACT}` : '',
    `Student question: ${question}`,
  ].filter(Boolean);
  const contents = [
    ...history.map((t) => ({ role: t.role, parts: [{ text: t.text }] })),
    { role: 'user', parts: [{ text: parts.join('\n\n') }] },
  ];
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: 'POST',
      signal: AbortSignal.timeout(timeout),
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents,
        generationConfig: { temperature: 0.3, maxOutputTokens: MAX_OUTPUT_TOKENS, thinkingConfig: thinkingFor(model) },
      }),
    },
  );
  if (!res.ok) {
    // Report the status and Google's own error codes only: never the message, the question or the key.
    const code = `gemini_${res.status}${await googleReason(res)}`;
    console.error(`chat: ${model} ${code}`);
    throw new ChatError(code);
  }
  const data = (await res.json()) as {
    candidates?: { finishReason?: string; content?: { parts?: { text?: string; thought?: boolean }[] } }[];
  };
  const text = (data.candidates?.[0]?.content?.parts ?? [])
    .filter((p) => !p.thought)
    .map((p) => p.text ?? '')
    .join('')
    .trim();
  if (!text) return "I couldn't produce an answer to that. Try rephrasing it as a business studies question.";
  // Hit the length cap mid-sentence: end cleanly instead of trailing off.
  return data.candidates?.[0]?.finishReason === 'MAX_TOKENS' ? `${text.replace(/\s+\S*$/, '')}…` : text;
}

async function handleChat(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const key = geminiKey(env);
  if (request.method === 'GET') {
    return json({ ok: true, ai: Boolean(key), model: key ? (env.GEMINI_MODEL || '').trim() || DEFAULT_MODEL : null });
  }
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const origin = request.headers.get('origin');
  if (origin) {
    let sameHost = false;
    try {
      sameHost = new URL(origin).host === url.host;
    } catch {
      sameHost = false;
    }
    if (!sameHost) return json({ error: 'Forbidden' }, 403);
  }

  const ip = request.headers.get('cf-connecting-ip') ?? 'unknown';
  if (rateLimited(ip)) return json({ error: 'Too many questions in a minute. Please wait a moment and try again.' }, 429);

  const raw = await request.text();
  if (raw.length > MAX_BODY) return json({ error: 'Request too large.' }, 413);
  let body: { question?: unknown; history?: unknown; page?: unknown; pageTitle?: unknown; pageContext?: unknown };
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ error: 'Invalid request.' }, 400);
  }
  const question = typeof body.question === 'string' ? body.question.trim() : '';
  if (!question) return json({ error: 'Please type a question.' }, 400);
  if (question.length > MAX_QUESTION) return json({ error: `Please keep questions under ${MAX_QUESTION} characters.` }, 400);
  const page = typeof body.page === 'string' ? body.page.slice(0, 200) : '';

  const index = await loadIndex(env, url.origin);
  const docs = retrieve(index, question, page);
  // The page text comes from the widget; without it (an older cached widget) use the outline entry for that URL.
  const sent = typeof body.pageContext === 'string' ? body.pageContext.replace(/\s+/g, ' ').trim() : '';
  const known = index.find((d) => d.url === page);
  const pageCtx: PageContext = {
    title: (typeof body.pageTitle === 'string' ? body.pageTitle.slice(0, 160) : '') || known?.title || '',
    url: page,
    text: (sent || known?.text || '').slice(0, MAX_PAGE_CONTEXT),
  };

  if (!key) {
    console.error('chat: GEMINI_API_KEY is missing or blank in the Worker runtime (Settings > Variables and Secrets)');
    return json({
      mode: 'offline',
      answer: docs.length
        ? 'The AI assistant is not switched on yet, but these BizLab pages match your question:'
        : 'The AI assistant is not switched on yet. Try the course pages or the case library.',
      sources: docs.length ? sourcesOf(docs, 4) : [{ title: 'All courses', url: '/academics/' }, { title: 'Case library', url: '/cases/' }],
    });
  }

  try {
    const { model, tried, answer } = await askGemini(env, key, question, cleanHistory(body.history), pageCtx);
    return json({ mode: 'ai', model, ...(tried.length ? { tried } : {}), answer, sources: sourcesOf(docs) });
  } catch (e) {
    const code = failCode(e);
    const tried = e instanceof ChatError ? e.tried : [];
    console.error(`chat: ${code}${tried.length ? ` (tried ${tried.join(', ')})` : ''}`);
    return json(
      {
        mode: 'offline',
        code,
        tried,
        error: 'The assistant is busy right now.',
        answer: 'The assistant could not answer just now. These BizLab pages may help:',
        sources: docs.length ? sourcesOf(docs, 4) : [{ title: 'All courses', url: '/academics/' }],
      },
      200,
    );
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/api/chat' || url.pathname === '/api/chat/') return handleChat(request, env);
    const moved = legacyRedirect(url.pathname);
    if (moved) return Response.redirect(new URL(moved + url.search, url.origin).toString(), 301);
    return env.ASSETS.fetch(request);
  },
};
