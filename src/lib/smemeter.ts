/**
 * SME-Meter: a 3-minute health check for small Nepali businesses.
 * Questions, scoring and the action library live here; src/pages/toolkit/sme-meter.astro draws
 * the form and runs the scoring in the browser. Nothing is sent to a server.
 */

export type Sector = 'retail' | 'fnb' | 'services' | 'ecommerce' | 'manufacturing' | 'tech';
export type PillarId = 'cash' | 'sales' | 'ops' | 'digital';

export const SECTORS: { id: Sector; label: string }[] = [
  { id: 'retail', label: 'Retail shop' },
  { id: 'fnb', label: 'Food & beverage (café, restaurant)' },
  { id: 'services', label: 'Services (clinic, salon, agency)' },
  { id: 'ecommerce', label: 'E-commerce / online seller' },
  { id: 'manufacturing', label: 'Manufacturing / production' },
  { id: 'tech', label: 'Tech / student startup' },
];

export const REVENUE_BRACKETS = [
  'Under NPR 1 lakh a month',
  'NPR 1–5 lakh a month',
  'NPR 5–20 lakh a month',
  'NPR 20 lakh – 1 crore a month',
  'Over NPR 1 crore a month',
];

export interface Action {
  title: string;
  why: string;
  steps: string[];
  tool?: { label: string; href: string };
  /** Replaces the first step for a sector, where the generic advice does not fit. */
  sector?: Partial<Record<Sector, string>>;
}

export interface Question {
  id: string;
  text: string;
  options: [string, string, string, string]; // answer for scores 1 to 4
  action: Action;
}

export interface Pillar {
  id: PillarId;
  name: string;
  icon: string;
  questions: Question[];
}

export const PILLARS: Pillar[] = [
  {
    id: 'cash',
    name: 'Cash flow & finance',
    icon: '💰',
    questions: [
      {
        id: 'separate',
        text: 'Do you keep business money separate from personal and family money?',
        options: ['Same pocket, same account', 'Mixed, but I try', 'Separate account, sometimes mixed', 'Fully separate; I pay myself a fixed draw'],
        action: {
          title: 'Separate business cash and pay yourself a fixed owner draw',
          why: 'When household spending comes out of the till, you cannot see whether the business actually makes money.',
          steps: [
            'Open a separate bank account (or wallet) used only for the business, and route all eSewa, Fonepay and card receipts into it.',
            'Decide a fixed monthly owner draw (salary) and transfer it on one date each month. Stop taking cash from the counter.',
          ],
        },
      },
      {
        id: 'receivables',
        text: 'Do you track who owes you money (udharo / credit sales) and follow up on time?',
        options: ['Not tracked', 'In my head or a loose notebook', 'Written list, irregular follow-up', 'Ledger or app, weekly follow-up'],
        action: {
          title: 'Put every udharo (credit sale) in one ledger and collect weekly',
          why: 'Unpaid credit is cash you have earned but cannot use. Before Dashain it can decide whether you can stock up.',
          steps: [
            'List every customer who owes you, with amount and date, in one ledger book or a free app such as a digital khata.',
            'Every Sunday, send a polite WhatsApp reminder for anything older than 30 days, and set a credit limit for repeat late payers.',
          ],
          sector: { services: 'List every unpaid invoice and insurance or corporate claim, with amount and due date, in one sheet.' },
        },
      },
      {
        id: 'runway',
        text: 'Do you know your monthly profit margin and how many months you could survive a slow season?',
        options: ['No idea', 'A rough guess', 'I know the margin, not the buffer', 'I know both and keep a cash buffer'],
        action: {
          title: 'Know your break-even and build an off-season cash buffer',
          why: 'Nepali sales swing with Dashain–Tihar, monsoon and the wedding season. A buffer stops a slow month from becoming a crisis.',
          steps: [
            'Add up fixed monthly costs (rent, salaries, loan EMI, utilities) and work out how much you must sell each month to break even.',
            'Set aside a share of festival-season profit until you hold two to three months of fixed costs as a buffer.',
          ],
          tool: { label: 'Break-even calculator', href: '/toolkit/#break-even' },
        },
      },
    ],
  },
  {
    id: 'sales',
    name: 'Sales & customers',
    icon: '🤝',
    questions: [
      {
        id: 'repeat',
        text: 'How much of your sales comes from repeat customers who come back on their own?',
        options: ['Almost none', 'Some regulars', 'About half', 'Most sales are repeat customers'],
        action: {
          title: 'Turn first-time buyers into regulars',
          why: 'Winning a new customer usually costs far more than keeping one. Regulars also bring friends and family.',
          steps: [
            'Collect phone numbers (with permission) and start a WhatsApp broadcast list for offers, new stock and festival greetings.',
            'Start a simple loyalty habit, such as a stamp card, a tenth-visit discount or a follow-up call a week after a service.',
          ],
          sector: {
            ecommerce: 'Send every buyer a thank-you message with a small discount code for their second order within 30 days.',
            tech: 'Call your first ten users and ask what would make them use the product every week.',
          },
        },
      },
      {
        id: 'visibility',
        text: 'Can customers find you online (Google Maps, Facebook/Instagram/TikTok, WhatsApp Business)?',
        options: ['Not online at all', 'A page I rarely update', 'Active on one channel', 'Listed, active and replying fast'],
        action: {
          title: 'Get found: Google Maps, WhatsApp Business and one active social page',
          why: 'Most customers in Nepal now search or message before they visit or buy, even for local shops and clinics.',
          steps: [
            'Claim your free Google Business Profile with correct hours, phone and photos, and set up WhatsApp Business with a catalogue.',
            'Pick one channel your customers use (Facebook, Instagram or TikTok) and post twice a week; reply to messages within a few hours.',
          ],
        },
      },
      {
        id: 'pricing',
        text: 'Are your prices clear, based on your costs, and reviewed at least once a year?',
        options: ['I copy competitors or guess', 'Based on cost long ago', 'Cost-based, rarely reviewed', 'Costed, displayed and reviewed yearly'],
        action: {
          title: 'Price from your costs, then display prices clearly',
          why: 'Inflation, fuel and rent keep rising. Prices set years ago can quietly turn your best sellers into losses.',
          steps: [
            'For your top ten products or services, list the full cost (materials, packaging, delivery, staff time) and your margin on each.',
            'Raise or drop the items that lose money, and show prices clearly on a menu, rate card or price tag.',
          ],
          tool: { label: 'Unit economics calculator', href: '/toolkit/#unit-economics' },
        },
      },
    ],
  },
  {
    id: 'ops',
    name: 'Operations & team',
    icon: '⚙️',
    questions: [
      {
        id: 'inventory',
        text: 'Are your stock and suppliers reliable (few stock-outs, little waste or dead stock)?',
        options: ['Frequent stock-outs or waste', 'Often a problem', 'Occasional problems', 'Counted regularly, backup suppliers'],
        action: {
          title: 'Count fast-moving stock and line up a backup supplier',
          why: 'Strikes, border delays and festival rushes cause stock-outs. Dead stock ties up cash you need elsewhere.',
          steps: [
            'Each week, count your 20 fastest-moving items and set a minimum level at which you reorder.',
            'Find a second supplier for your three most important items, and clear slow stock with a bundle or seasonal sale.',
          ],
          sector: {
            fnb: 'Track daily waste (expired milk, unsold bakery) for two weeks and cut the order size of items you throw away most.',
            services: 'List the consumables and equipment you cannot run without, and keep a minimum stock and a service contact for each.',
            tech: 'List the tools, servers and freelancers you depend on, and note a backup option for each.',
          },
        },
      },
      {
        id: 'owner',
        text: 'Can the business run for a week without you?',
        options: ['It stops without me', 'Barely, with many calls', 'Mostly, with a trusted person', 'Yes, the team runs it'],
        action: {
          title: 'Reduce owner-dependency: train one trusted second-in-charge',
          why: 'If everything depends on you, illness, a family event or travel stops the business and growth stalls.',
          steps: [
            'Write down the five tasks only you can do today (cash, ordering, key customers, pricing, opening) and choose one to hand over this month.',
            'Train one person, let them run a full day while you are away, and review together afterwards.',
          ],
        },
      },
      {
        id: 'sop',
        text: 'Do you have simple written routines (opening/closing, quality checks, customer handling)?',
        options: ['Nothing written', 'In my head only', 'Some notes', 'Written checklists the team follows'],
        action: {
          title: 'Write three one-page checklists',
          why: 'Checklists keep quality the same whoever is on shift, and make training new staff much faster.',
          steps: [
            'Write an opening checklist, a closing checklist (including the cash count) and a customer complaint routine, each on one page.',
            'Stick them where the work happens, in Nepali if the team prefers, and tick them daily for a month.',
          ],
        },
      },
    ],
  },
  {
    id: 'digital',
    name: 'Digital & compliance',
    icon: '📲',
    questions: [
      {
        id: 'payments',
        text: 'Do you accept QR and digital payments (Fonepay, eSewa, Khalti, cards) and reconcile them?',
        options: ['Cash only', 'QR accepted, never checked', 'Checked now and then', 'Accepted and reconciled daily'],
        action: {
          title: 'Accept QR payments and reconcile them every day',
          why: 'Customers expect to scan and pay. Unchecked QR receipts hide errors, fake screenshots and missing payments.',
          steps: [
            'Display a Fonepay/eSewa/Khalti QR at the counter (one QR routed to the business account is simplest).',
            'At closing, match the day\'s wallet and bank statement with your sales book, and never accept a screenshot as proof of payment.',
          ],
          sector: { ecommerce: 'Offer eSewa, Khalti and Fonepay at checkout alongside cash on delivery, and match courier COD remittances to orders every week.' },
        },
      },
      {
        id: 'books',
        text: 'Are your PAN/VAT registration, bills and bookkeeping up to date?',
        options: ['Not registered or no books', 'Registered, books behind', 'Mostly up to date', 'Registered, billed and filed on time'],
        action: {
          title: 'Get PAN/VAT, billing and monthly books in order',
          why: 'Clean books protect you from penalties and are the first thing a bank or investor asks for when you need a loan.',
          steps: [
            'Confirm your PAN (and VAT, if your turnover requires it) with the tax office or an accountant, and issue a proper bill for every sale.',
            'Record income and expenses monthly in a simple book or accounting software, and keep a filing calendar so returns are never late.',
          ],
        },
      },
      {
        id: 'data',
        text: 'Do you track a few key numbers each week (sales, best sellers, customer count)?',
        options: ['Nothing tracked', 'I look only at the cash box', 'Some numbers, irregularly', 'A weekly dashboard I act on'],
        action: {
          title: 'Track five numbers every week',
          why: 'You cannot fix what you do not measure. Five numbers on one page show problems weeks before they hit your cash.',
          steps: [
            'Every Sunday, note total sales, number of customers or orders, average bill, top three sellers and cash in hand.',
            'Compare with last week and the same festival period last year, and pick one thing to improve next week.',
          ],
          sector: {
            ecommerce: 'Every week, note orders, ad spend, cost per order, return rate and repeat buyers.',
            tech: 'Every week, note active users, sign-ups, churned users, revenue and cash burn.',
          },
        },
      },
    ],
  },
];

export const QUESTIONS = PILLARS.flatMap((p) => p.questions.map((q) => ({ ...q, pillar: p.id })));

export type Status = 'Strong' | 'Growing' | 'Needs Attention' | 'At Risk';

export interface Result {
  score: number;
  status: Status;
  pillars: { id: PillarId; name: string; icon: string; score: number }[];
  actions: (Action & { pillar: string; firstStep: string; answer: number })[];
  /** Set when one pillar is so weak that it caps the status, whatever the average. */
  critical?: { name: string; score: number };
}

/** Answer 1–4 → 0–100. */
const pct = (v: number) => ((v - 1) / 3) * 100;

export function statusOf(score: number): Status {
  if (score >= 80) return 'Strong';
  if (score >= 60) return 'Growing';
  if (score >= 40) return 'Needs Attention';
  return 'At Risk';
}

/** Colour band for a pillar bar: emerald, amber or rose. */
export function band(score: number): 'good' | 'mid' | 'low' {
  return score >= 70 ? 'good' : score >= 45 ? 'mid' : 'low';
}

/**
 * Score the answers and pick three actions: the weakest answers first; among equal answers, a
 * pillar not yet in the plan, then the weaker pillar. At most two actions come from one pillar.
 * A pillar below 30 caps the status at Needs Attention: one collapsed area can sink a business.
 */
export function evaluate(answers: Record<string, number>, sector?: Sector): Result {
  const pillars = PILLARS.map((p) => ({
    id: p.id,
    name: p.name,
    icon: p.icon,
    score: p.questions.reduce((a, q) => a + pct(answers[q.id] ?? 1), 0) / p.questions.length,
  }));
  const score = Math.round(pillars.reduce((a, p) => a + p.score, 0) / pillars.length);
  const pillarScore = new Map(pillars.map((p) => [p.id, p.score]));
  const picked: typeof QUESTIONS = [];
  const perPillar = new Map<PillarId, number>();
  while (picked.length < 3) {
    const next = QUESTIONS.filter((q) => !picked.includes(q) && (perPillar.get(q.pillar) ?? 0) < 2).sort(
      (a, b) =>
        (answers[a.id] ?? 1) - (answers[b.id] ?? 1) ||
        (perPillar.get(a.pillar) ?? 0) - (perPillar.get(b.pillar) ?? 0) ||
        pillarScore.get(a.pillar)! - pillarScore.get(b.pillar)!,
    )[0];
    picked.push(next);
    perPillar.set(next.pillar, (perPillar.get(next.pillar) ?? 0) + 1);
  }
  const actions = picked.map((q) => ({
    ...q.action,
    pillar: PILLARS.find((p) => p.id === q.pillar)!.name,
    firstStep: (sector && q.action.sector?.[sector]) || q.action.steps[0],
    answer: answers[q.id] ?? 1,
  }));
  const weakest = [...pillars].sort((a, b) => a.score - b.score)[0];
  let status = statusOf(score);
  const critical = weakest.score < 30 && (status === 'Strong' || status === 'Growing') ? { name: weakest.name, score: Math.round(weakest.score) } : undefined;
  if (critical) status = 'Needs Attention';
  return { score, status, pillars: pillars.map((p) => ({ ...p, score: Math.round(p.score) })), actions, critical };
}
