/**
 * SimLab: a six-quarter venture simulation for BizLab classes. Pure functions, no DOM:
 * src/pages/toolkit/simlab.astro draws the interface. Events are drawn from a seeded random
 * generator, so one game code gives a whole class the same six event cards. Everything else
 * follows from the player's decisions.
 */

export type Level = 0 | 1 | 2;
export type ScenarioId = 'cafe' | 'd2c' | 'saas';

export interface Decision {
  price: Level;
  marketing: number; // NPR per month
  ops: Level;
}

/** What an event card does to one scenario for the quarter it is drawn (and, with `persist`, after). */
export interface Effect {
  demand?: number; // multiplies footfall, new customers or sign-ups
  cogs?: number; // multiplies unit cost
  fixedAdd?: number; // NPR per month this quarter
  trust?: number; // points, applied at the start of the quarter
  cac?: number; // multiplies customer acquisition cost
  churnAdd?: number; // added to monthly churn (SaaS, D2C)
  deliveryAdd?: number; // NPR per order (D2C)
  wasteAdd?: number; // added to waste share (café)
  organicAdd?: number; // extra organic sign-ups per month (SaaS)
  oneOff?: { revenue: number; cost: number; pool?: number }; // a deal booked once this quarter
  qualityShield?: boolean; // high-quality operations halve the trust hit
  persist?: Partial<Persistent>;
}

export interface Persistent {
  demandMult: number;
  fixedAdd: number;
  costMult: number;
  cacMult: number;
  churnAdd: number;
  deliveryAdd: number;
}

export interface EventVariant {
  title: string;
  text: string;
  effect: Effect;
}

export interface SimEvent {
  id: string;
  icon: string;
  tone: 'good' | 'bad' | 'mixed';
  quarters?: number[]; // quarters (1–6) in which the event can be drawn; all if missing
  variants: Partial<Record<ScenarioId, EventVariant>>;
}

export interface Kpi {
  label: string;
  value: string;
}

export interface QuarterResult {
  q: number;
  eventId: string;
  decision: Decision;
  revenue: number;
  cogs: number;
  other: number; // waste or delivery
  fixed: number;
  marketing: number;
  profit: number;
  cashStart: number;
  cashEnd: number;
  trustStart: number;
  trustEnd: number;
  monthlyRevenue: number;
  monthlyNet: number;
  runway: number | null; // months; null = cash-positive
  units: number; // orders or subscribers at quarter end
  pool: number;
  kpis: Kpi[];
  memo: [string, string];
  bankrupt: boolean;
}

export interface GameState {
  scenario: ScenarioId;
  code: number;
  cash: number;
  trust: number;
  pool: number;
  persist: Persistent;
  events: string[]; // one per quarter, drawn at the start
  history: QuarterResult[];
  over: boolean;
}

export const QUARTERS = 6;
export const QUARTER_LABELS = [
  'Q1 · Shrawan–Asoj',
  'Q2 · Kartik–Poush',
  'Q3 · Magh–Chaitra',
  'Q4 · Baisakh–Asar',
  'Q5 · Shrawan–Asoj (Year 2)',
  'Q6 · Kartik–Poush (Year 2)',
];

/* ------------------------------------------------------------------ scenarios */

interface MonthIn {
  s: GameState;
  d: Decision;
  e: Effect;
  q: number; // quarter number, 1–6
}
interface MonthOut {
  revenue: number;
  cogs: number;
  other: number;
  fixed: number;
  units: number;
  pool: number;
  // values for the memo and the quarter's KPIs
  demandParts: Record<string, number>;
  stats: Record<string, number>;
}

export interface Scenario {
  id: ScenarioId;
  name: string;
  place: string;
  icon: string;
  tagline: string;
  watch: string[]; // what the scenario teaches
  startCash: number;
  startTrust: number;
  startPool: number;
  prices: [number, number, number];
  priceUnit: string;
  opsLabels: [string, string, string];
  marketing: { min: number; max: number; step: number; start: number };
  unicorn: number; // valuation (NPR) for the top grade
  month(m: MonthIn): MonthOut;
  kpis(r: { months: MonthOut[]; d: Decision; s: GameState }): Kpi[];
  multiple(x: { trust: number; growth: number; margin: number }): number;
  annualBase(last: QuarterResult): number; // revenue base for valuation
  pivot: string; // one-line takeaway used in the scorecard
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const trustFactor = (t: number) => 0.6 + (0.8 * t) / 100;
/** How far customers accept a premium price: 0 at trust 50 or below, 1 at trust 80 and above. */
const premiumFit = (t: number) => clamp((t - 50) / 30, 0, 1);

export const SCENARIOS: Record<ScenarioId, Scenario> = {
  cafe: {
    id: 'cafe',
    name: 'Specialty Café',
    place: 'Lakeside, Pokhara',
    icon: '☕',
    tagline: 'A 30-seat specialty coffee shop for tourists, students and remote workers.',
    watch: ['Footfall and average ticket', 'Inventory waste', 'Rent and staff as fixed costs'],
    startCash: 1_500_000,
    startTrust: 58,
    startPool: 0,
    prices: [190, 260, 360],
    priceUnit: 'average ticket',
    opsLabels: ['Lean: part-time staff, local beans', 'Balanced: trained team, good beans', 'High quality: certified baristas, specialty beans'],
    marketing: { min: 0, max: 150_000, step: 5_000, start: 40_000 },
    unicorn: 30_000_000,
    month({ s, d, e, q }) {
      const price = this.prices[d.price];
      const priceDemand = [1.3, 1, 0.74 * (0.7 + 0.3 * premiumFit(s.trust))][d.price];
      const mkt = 1 + 0.45 * (1 - Math.exp(-d.marketing / 60_000));
      const growth = 1 + 0.03 * (q - 1);
      const tf = trustFactor(s.trust);
      const ev = (e.demand ?? 1) * s.persist.demandMult;
      const units = 2600 * priceDemand * mkt * tf * ev * growth;
      const unitCost = ([70, 88, 115][d.ops] + (d.price === 2 ? 15 : 0)) * (e.cogs ?? 1) * s.persist.costMult;
      const waste = [0.09, 0.06, 0.04][d.ops] + (e.wasteAdd ?? 0);
      const fixed = 150_000 + [170_000, 230_000, 310_000][d.ops] + 35_000 + s.persist.fixedAdd + (e.fixedAdd ?? 0);
      return {
        revenue: units * price,
        cogs: units * unitCost,
        other: units * unitCost * waste,
        fixed,
        units,
        pool: 0,
        demandParts: { price: priceDemand * price, priceDemand, mkt, trust: tf, event: ev, pool: 1 },
        stats: { daily: units / 30, waste, unitCost, price, fixed },
      };
    },
    kpis({ months }) {
      const m = months[2];
      const margin = m.stats.price - m.stats.unitCost * (1 + m.stats.waste);
      return [
        { label: 'Customers per day', value: Math.round(m.stats.daily).toString() },
        { label: 'Inventory waste', value: `${Math.round(m.stats.waste * 100)}%` },
        { label: 'Break-even orders/day', value: margin > 0 ? Math.ceil(m.stats.fixed / margin / 30).toString() : 'n/a' },
      ];
    },
    multiple: ({ trust, margin }) => 0.8 + trust / 100 + clamp(margin, 0, 0.3) * 3,
    annualBase: (last) => last.monthlyRevenue * 12,
    pivot: 'A café wins on daily footfall times margin per cup, paid for out of fixed rent and staff.',
  },

  d2c: {
    id: 'd2c',
    name: 'D2C Nepali Brand',
    place: 'Online, delivering across Nepal',
    icon: '🛍️',
    tagline: 'A direct-to-consumer brand selling Nepali-made bags and accessories online.',
    watch: ['Customer acquisition cost (CAC)', 'Repeat orders and lifetime value', 'Delivery cost per order'],
    startCash: 2_000_000,
    startTrust: 55,
    startPool: 600,
    prices: [1100, 1500, 2100],
    priceUnit: 'average order',
    opsLabels: ['Lean: basic packaging, slow support', 'Balanced: good packaging, 2-day support', 'High quality: premium packing, same-day support'],
    marketing: { min: 0, max: 400_000, step: 10_000, start: 150_000 },
    unicorn: 45_000_000,
    month({ s, d, e }) {
      const aov = this.prices[d.price];
      const cac =
        650 * [0.8, 1, 1.35 / (0.65 + 0.35 * premiumFit(s.trust))][d.price] * (1.3 - s.trust / 200) * (1 + d.marketing / 350_000) * (e.cac ?? 1) * s.persist.cacMult;
      const ev = (e.demand ?? 1) * s.persist.demandMult;
      const fresh = cac > 0 ? (d.marketing / cac) * ev : 0;
      const repeatRate = (0.1 + (0.25 * s.trust) / 100) * [1.1, 1, 0.9][d.price];
      const repeat = s.pool * repeatRate * ev;
      const orders = fresh + repeat + (s.trust > 60 ? s.pool * 0.01 : 0);
      const churn = clamp(0.08 + (1 - s.trust / 100) * 0.1 + (e.churnAdd ?? 0) + s.persist.churnAdd, 0.03, 0.5);
      const unitCost = [430, 520, 640][d.ops] * (d.price === 2 ? 1.1 : 1) * (e.cogs ?? 1) * s.persist.costMult;
      const delivery = 150 + (e.deliveryAdd ?? 0) + s.persist.deliveryAdd;
      const fixed = [120_000, 170_000, 240_000][d.ops] + s.persist.fixedAdd + (e.fixedAdd ?? 0);
      const pool = s.pool * (1 - churn) + fresh;
      return {
        revenue: orders * aov,
        cogs: orders * unitCost,
        other: orders * delivery,
        fixed,
        units: orders,
        pool,
        demandParts: { price: aov * [1.25, 1, 0.75][d.price], priceDemand: 1, mkt: fresh + 1, trust: repeatRate, event: ev, pool: s.pool },
        stats: { cac, fresh, repeatRate, churn, aov, unitCost, delivery },
      };
    },
    kpis({ months }) {
      const m = months[2].stats;
      const gm = m.aov - m.unitCost - m.delivery;
      const ltv = gm * (1 + m.repeatRate / m.churn);
      return [
        { label: 'CAC', value: m.fresh > 0 ? npr(m.cac) : 'n/a' },
        { label: 'Lifetime value', value: npr(ltv) },
        { label: 'LTV : CAC', value: m.fresh > 0 ? `${(ltv / m.cac).toFixed(1)} : 1` : 'n/a' },
      ];
    },
    multiple: ({ trust, growth, margin }) => 0.8 + trust / 100 + clamp(growth - 1, 0, 2) * 0.6 + Math.max(margin, 0) * 2,
    annualBase: (last) => last.monthlyRevenue * 12,
    pivot: 'A D2C brand lives or dies on repeat orders: each customer must be worth more than it cost to win.',
  },

  saas: {
    id: 'saas',
    name: 'B2B SaaS Startup',
    place: 'Kathmandu, selling to SMEs',
    icon: '💻',
    tagline: 'Billing and VAT software for Nepali SMEs, sold as a monthly subscription. Seed round banked.',
    watch: ['Monthly churn', 'Subscription pricing and MRR', 'Burn rate, runway and hiring'],
    startCash: 8_000_000,
    startTrust: 55,
    startPool: 60,
    prices: [2500, 4500, 8000],
    priceUnit: 'per customer per month',
    opsLabels: ['Lean: 3-person team, email support', 'Balanced: 5-person team, onboarding', 'High quality: 7-person team, customer success'],
    marketing: { min: 0, max: 500_000, step: 10_000, start: 200_000 },
    unicorn: 130_000_000,
    month({ s, d, e }) {
      const price = this.prices[d.price];
      const cac =
        18_000 * [0.75, 1, 1.7 / (0.65 + 0.35 * premiumFit(s.trust))][d.price] * (1.4 - s.trust / 125) * (1 + d.marketing / 1_000_000) * (e.cac ?? 1) * s.persist.cacMult;
      const ev = (e.demand ?? 1) * s.persist.demandMult;
      const organic = ((2 + s.trust / 25) * [1.2, 1, 0.7][d.price] + [0, 1, 2][d.ops] + (e.organicAdd ?? 0)) * ev;
      const fresh = (cac > 0 ? d.marketing / cac : 0) * ev + organic;
      const churn = clamp(
        [0.03, 0.04, 0.06][d.price] + [0.04, 0.015, 0.005][d.ops] + (e.churnAdd ?? 0) + s.persist.churnAdd,
        0.005,
        0.4,
      );
      const pool = s.pool * (1 - churn) + fresh;
      const fixed = [280_000, 420_000, 620_000][d.ops] + 50_000 + s.persist.fixedAdd + (e.fixedAdd ?? 0);
      return {
        revenue: s.pool * price,
        cogs: s.pool * 400 * (e.cogs ?? 1) * s.persist.costMult,
        other: 0,
        fixed,
        units: s.pool,
        pool,
        demandParts: { price, priceDemand: 1, mkt: fresh, trust: s.trust, event: ev, pool: s.pool },
        stats: { cac, fresh, churn, price },
      };
    },
    kpis({ months }) {
      const m = months[2].stats;
      const ltv = (m.price * 0.9) / m.churn;
      return [
        { label: 'Monthly churn', value: `${(m.churn * 100).toFixed(1)}%` },
        { label: 'CAC', value: npr(m.cac) },
        { label: 'LTV : CAC', value: `${(ltv / m.cac).toFixed(1)} : 1` },
      ];
    },
    multiple: ({ trust, growth }) => 2 + (4 * trust) / 100 + clamp(growth - 1, 0, 3) * 1.2,
    annualBase: (last) => last.monthlyRevenue * 12,
    pivot: 'SaaS value compounds: low churn and an LTV well above CAC are worth more than one big quarter.',
  },
};

/* ------------------------------------------------------------------ event cards */

export const EVENTS: SimEvent[] = [
  {
    id: 'dashain',
    icon: '🪁',
    tone: 'mixed',
    quarters: [1, 2, 5, 6],
    variants: {
      cafe: { title: 'Festive Dashain–Tihar surge', text: 'Families and domestic tourists fill Lakeside for the festivals. Footfall jumps, but so does staff overtime.', effect: { demand: 1.28, fixedAdd: 25_000 } },
      d2c: { title: 'Festive Dashain–Tihar surge', text: 'Gift shopping peaks and remittances arrive. Orders surge, and couriers are stretched.', effect: { demand: 1.45, deliveryAdd: 25 } },
      saas: { title: 'Dashain–Tihar slowdown', text: 'Offices close for two weeks. Clients delay sign-ups and purchase decisions until after the festivals.', effect: { demand: 0.75 } },
    },
  },
  {
    id: 'strike',
    icon: '🚧',
    tone: 'bad',
    variants: {
      cafe: { title: 'Transport strike and supply delay', text: 'A three-day bandh blocks the highway. Milk and beans arrive late and at a premium, and some stock spoils.', effect: { demand: 0.88, cogs: 1.12, wasteAdd: 0.04 } },
      d2c: { title: 'Transport strike and supply delay', text: 'Deliveries outside the Valley stop for a week. Customers wait, couriers charge more, and some cancel.', effect: { demand: 0.82, deliveryAdd: 60, trust: -3 } },
      saas: { title: 'Transport strike', text: 'Sales meetings outside Kathmandu are cancelled for a week. Online demos keep a few deals moving.', effect: { demand: 0.92 } },
    },
  },
  {
    id: 'inflation',
    icon: '⛽',
    tone: 'bad',
    variants: {
      cafe: { title: 'Fuel and inflation spike', text: 'Fuel prices rise after an India supply cut. Milk, sugar and gas cost more, and customers trim treats.', effect: { cogs: 1.12, demand: 0.95, persist: { costMult: 1.04 } } },
      d2c: { title: 'Fuel and inflation spike', text: 'Fuel prices push up fabric, packaging and courier rates. Shoppers become more price-sensitive.', effect: { cogs: 1.08, deliveryAdd: 20, demand: 0.93, persist: { costMult: 1.03 } } },
      saas: { title: 'Inflation squeezes SME budgets', text: 'Rising costs make small businesses cut subscriptions they see as optional.', effect: { churnAdd: 0.015, demand: 0.9 } },
    },
  },
  {
    id: 'viral',
    icon: '📱',
    tone: 'good',
    variants: {
      cafe: { title: 'Viral TikTok review', text: 'A Nepali food vlogger posts your latte art. The video crosses half a million views in a week.', effect: { demand: 1.3, trust: 6 } },
      d2c: { title: 'Viral TikTok review', text: 'An influencer unboxes your bag on TikTok and tags you. Followers flood your page.', effect: { demand: 1.35, cac: 0.7, trust: 5 } },
      saas: { title: 'Client success story goes viral', text: 'A well-known retailer posts on LinkedIn that your software cut VAT filing time in half.', effect: { cac: 0.7, organicAdd: 4, trust: 5 } },
    },
  },
  {
    id: 'competitor',
    icon: '🏪',
    tone: 'bad',
    variants: {
      cafe: { title: 'New competitor opens nearby', text: 'A franchise café opens two doors away with an opening discount, and some regulars drift over.', effect: { demand: 0.85, persist: { demandMult: 0.95 } } },
      d2c: { title: 'New competitor copies your designs', text: 'A larger seller copies your best-seller and outbids you on Facebook ads.', effect: { cac: 1.3, persist: { cacMult: 1.1 } } },
      saas: { title: 'Funded competitor enters', text: 'A competitor with foreign funding offers six months free to switch.', effect: { churnAdd: 0.02, cac: 1.25, persist: { cacMult: 1.08, churnAdd: 0.005 } } },
    },
  },
  {
    id: 'bulk',
    icon: '🤝',
    tone: 'good',
    variants: {
      cafe: { title: 'Corporate bulk order', text: 'An INGO books your café to cater a three-day regional conference for 150 delegates.', effect: { oneOff: { revenue: 350_000, cost: 160_000 } } },
      d2c: { title: 'Corporate bulk order', text: 'A bank orders 400 branded bags as Tihar gifts for its staff.', effect: { oneOff: { revenue: 480_000, cost: 260_000 } } },
      saas: { title: 'Corporate bulk deal', text: 'A cooperative federation buys an annual plan for 15 member co-ops and pays upfront.', effect: { oneOff: { revenue: 600_000, cost: 60_000, pool: 15 } } },
    },
  },
  {
    id: 'monsoon',
    icon: '🌧️',
    tone: 'bad',
    quarters: [1, 4, 5],
    variants: {
      cafe: { title: 'Monsoon landslides', text: 'Landslides cut the Prithvi Highway for days and tourists cancel. Lakeside goes quiet.', effect: { demand: 0.8 } },
      d2c: { title: 'Monsoon landslides', text: 'Landslides delay deliveries to the hills, and returns rise from damaged parcels.', effect: { deliveryAdd: 40, demand: 0.92, trust: -2 } },
      saas: { title: 'Monsoon power and internet cuts', text: 'Outages at client offices slow onboarding for a month.', effect: { demand: 0.9 } },
    },
  },
  {
    id: 'costup',
    icon: '📈',
    tone: 'bad',
    variants: {
      cafe: { title: 'Landlord raises the rent', text: 'Your landlord raises the rent by 20% from this quarter. Lakeside rents keep climbing.', effect: { persist: { fixedAdd: 30_000 } } },
      d2c: { title: 'Courier raises its rates', text: 'Your delivery partner raises rates by NPR 30 per parcel, permanently.', effect: { persist: { deliveryAdd: 30 } } },
      saas: { title: 'Cloud bill rises with the dollar', text: 'The rupee weakens and your USD hosting bill climbs by a third.', effect: { cogs: 1.35, persist: { costMult: 1.25 } } },
    },
  },
  {
    id: 'season',
    icon: '🏔️',
    tone: 'good',
    quarters: [2, 3, 6],
    variants: {
      cafe: { title: 'Peak trekking season', text: 'Clear skies bring trekkers back to Pokhara before and after the Annapurna circuit.', effect: { demand: 1.22 } },
      d2c: { title: 'Wedding season demand', text: 'Wedding season drives gift and accessory orders across the country.', effect: { demand: 1.2 } },
      saas: { title: 'Digital billing push', text: 'The tax office pushes e-billing for SMEs. Businesses look for compliant software.', effect: { organicAdd: 6, demand: 1.15 } },
    },
  },
  {
    id: 'crisis',
    icon: '⚠️',
    tone: 'bad',
    variants: {
      cafe: { title: 'Food-safety complaint goes online', text: 'A customer posts about an upset stomach on Facebook, and the post spreads in local groups.', effect: { trust: -9, demand: 0.92, qualityShield: true } },
      d2c: { title: 'A defective batch', text: 'Stitching fails on a batch of bags. Refund requests and one-star reviews follow.', effect: { trust: -8, cogs: 1.08, qualityShield: true } },
      saas: { title: 'Outage during the VAT deadline', text: 'Your servers go down for six hours on the VAT filing deadline. Clients are furious.', effect: { trust: -9, churnAdd: 0.02, qualityShield: true } },
    },
  },
];

const eventById = (id: string) => EVENTS.find((e) => e.id === id)!;
export function eventFor(state: GameState, q: number): EventVariant & { icon: string; tone: SimEvent['tone']; id: string } {
  const ev = eventById(state.events[q - 1]);
  return { ...ev.variants[state.scenario]!, icon: ev.icon, tone: ev.tone, id: ev.id };
}

/* ------------------------------------------------------------------ game flow */

/** Small seeded generator (mulberry32), so a game code always draws the same events. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function drawEvents(scenario: ScenarioId, code: number): string[] {
  const rand = rng(code * 31 + scenario.length * 7919 + scenario.charCodeAt(0));
  const out: string[] = [];
  for (let q = 1; q <= QUARTERS; q++) {
    const pool = EVENTS.filter(
      (e) => e.variants[scenario] && (!e.quarters || e.quarters.includes(q)) && e.id !== out[q - 2] && (e.id === 'dashain' || !out.includes(e.id)),
    );
    out.push(pool[Math.floor(rand() * pool.length)].id);
  }
  return out;
}

export function newGame(scenario: ScenarioId, code: number): GameState {
  const sc = SCENARIOS[scenario];
  return {
    scenario,
    code,
    cash: sc.startCash,
    trust: sc.startTrust,
    pool: sc.startPool,
    persist: { demandMult: 1, fixedAdd: 0, costMult: 1, cacMult: 1, churnAdd: 0, deliveryAdd: 0 },
    events: drawEvents(scenario, code),
    history: [],
    over: false,
  };
}

export function defaultDecision(scenario: ScenarioId, last?: Decision): Decision {
  return last ? { ...last } : { price: 1, marketing: SCENARIOS[scenario].marketing.start, ops: 1 };
}

/** Run one quarter (three months) and return the new state. The input state is not changed. */
export function advance(prev: GameState, d: Decision): GameState {
  const sc = SCENARIOS[prev.scenario];
  const q = prev.history.length + 1;
  const evMeta = eventFor(prev, q);
  const e = evMeta.effect;
  const s: GameState = { ...prev, persist: { ...prev.persist }, history: [...prev.history] };

  // Lasting effects start this quarter.
  for (const [k, v] of Object.entries(e.persist ?? {}) as [keyof Persistent, number][]) {
    s.persist[k] = k === 'fixedAdd' || k === 'churnAdd' || k === 'deliveryAdd' ? s.persist[k] + v : s.persist[k] * v;
  }
  const trustStart = s.trust;
  if (e.trust) s.trust = clamp(s.trust + (e.qualityShield && d.ops === 2 && e.trust < 0 ? e.trust / 2 : e.trust), 0, 100);

  const cashStart = s.cash;
  const months: MonthOut[] = [];
  let bankrupt = false;
  for (let i = 0; i < 3; i++) {
    const m = sc.month({ s, d, e, q });
    months.push(m);
    s.pool = m.pool;
    s.cash += m.revenue - m.cogs - m.other - m.fixed - d.marketing;
    if (s.cash < 0) bankrupt = true;
  }
  if (e.oneOff) {
    s.cash += e.oneOff.revenue - e.oneOff.cost;
    if (e.oneOff.pool) s.pool += e.oneOff.pool;
  }

  // Quality, price and time move trust for next quarter.
  const opsTrust = [-7, 0, 5][d.ops];
  const priceTrust = d.price === 0 ? 1 : d.price === 1 ? 0 : d.ops === 2 ? 1 : d.ops === 0 ? -5 : -2;
  const trustMid = s.trust;
  const delta = opsTrust + priceTrust;
  // Gains get harder near the top; losses do not.
  s.trust = clamp(s.trust + (delta > 0 ? (delta * (100 - s.trust)) / 45 : delta) + (55 - s.trust) * 0.1, 0, 100);

  const sum = (k: 'revenue' | 'cogs' | 'other' | 'fixed') => months.reduce((a, m) => a + m[k], 0);
  const oneRev = e.oneOff?.revenue ?? 0;
  const oneCost = e.oneOff?.cost ?? 0;
  const revenue = sum('revenue') + oneRev;
  const cogs = sum('cogs') + oneCost;
  const other = sum('other');
  const fixed = sum('fixed');
  const marketing = d.marketing * 3;
  const profit = revenue - cogs - other - fixed - marketing;
  const last = months[2];
  const monthlyNet = last.revenue - last.cogs - last.other - last.fixed - d.marketing;
  const runway = monthlyNet >= 0 ? null : Math.max(0, s.cash) / -monthlyNet;

  const r: QuarterResult = {
    q,
    eventId: evMeta.id,
    decision: { ...d },
    revenue,
    cogs,
    other,
    fixed,
    marketing,
    profit,
    cashStart,
    cashEnd: s.cash,
    trustStart,
    trustEnd: s.trust,
    monthlyRevenue: last.revenue,
    monthlyNet,
    runway,
    units: last.units,
    pool: s.pool,
    kpis: sc.kpis({ months, d, s }),
    memo: ['', ''],
    bankrupt: bankrupt || s.cash < 0,
  };
  r.memo = memo(sc, prev, r, months, evMeta, trustMid);
  s.history.push(r);
  s.over = r.bankrupt || q >= QUARTERS;
  return s;
}

/* ------------------------------------------------------------------ board memo */

/** Runway for people: months to one decimal, or "over 3 years". */
export function runwayText(r: { runway: number | null }): string {
  if (r.runway === null) return 'cash-positive';
  return r.runway > 36 ? 'over 3 years' : `${r.runway.toFixed(1)} months`;
}
/** An event title inside a sentence: "New competitor…" → "new competitor…", but "Dashain…" stays. */
const inSentence = (t: string) => (/^(Dashain|TikTok)/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1));

const pct = (x: number) => `${x >= 0 ? '+' : '−'}${Math.abs(Math.round(x * 100))}%`;

function memo(
  sc: Scenario,
  prev: GameState,
  r: QuarterResult,
  months: MonthOut[],
  ev: EventVariant,
  trustMid: number,
): [string, string] {
  const before = prev.history.at(-1);
  const m = months[2];
  // Each driver has a signed size: positive pushed monthly revenue up, negative pushed it down, 0 = either way.
  const drivers: { size: number; text: string }[] = [];
  const evDemand = ev.effect.demand ?? 1;
  if (evDemand !== 1) drivers.push({ size: Math.log(evDemand), text: `${inSentence(ev.title)} (${pct(evDemand - 1)} demand)` });
  if (before) {
    const was = eventFor(prev, before.q);
    const wasDemand = was.effect.demand ?? 1;
    if (wasDemand !== 1 && was.title !== ev.title) drivers.push({ size: -Math.log(wasDemand) * 0.9, text: `the end of last quarter's ${inSentence(was.title)}` });
    const d0 = before.decision;
    const d1 = r.decision;
    if (d0.price !== d1.price) {
      const up = d1.price > d0.price;
      drivers.push({ size: 0, text: up ? `the move to ${['budget', 'market', 'premium'][d1.price]} pricing (more per sale, fewer buyers)` : `the cut to ${['budget', 'market', 'premium'][d1.price]} pricing (less per sale, more buyers)` });
    }
    if (d0.marketing !== d1.marketing) {
      const ratio = (d1.marketing + 1) / (d0.marketing + 1);
      drivers.push({ size: clamp(Math.log(ratio) * 0.4, -0.6, 0.6), text: `${d1.marketing > d0.marketing ? 'higher' : 'lower'} marketing spend (NPR ${short(d1.marketing)}/month)` });
    }
  }
  const trustMove = trustMid - (before?.trustEnd ?? sc.startTrust);
  if (Math.abs(trustMove) >= 3) drivers.push({ size: trustMove / 30, text: `${trustMove > 0 ? 'stronger' : 'weaker'} customer trust (${Math.round(trustMid)}/100)` });
  if (sc.id !== 'cafe' && before && Math.abs(r.pool - before.pool) / Math.max(1, before.pool) > 0.08)
    drivers.push({ size: (r.pool > before.pool ? 1 : -1) * 0.25, text: `${r.pool > before.pool ? 'a growing' : 'a shrinking'} ${sc.id === 'saas' ? 'subscriber' : 'customer'} base (${Math.round(r.pool).toLocaleString('en-IN')})` });

  const change = before ? r.monthlyRevenue / Math.max(1, before.monthlyRevenue) - 1 : 0;
  const dir = !before || Math.abs(change) < 0.02 ? 0 : Math.sign(change);
  // Cite only drivers that pushed the same way as revenue moved (neutral ones always fit).
  const fitting = drivers.filter((x) => dir === 0 || x.size === 0 || Math.sign(x.size) === dir);
  fitting.sort((a, b) => (Math.abs(b.size) || 0.3) - (Math.abs(a.size) || 0.3));
  const mag = `${Math.abs(Math.round(change * 100))}%`;
  const head = before
    ? `Monthly revenue ${dir === 0 ? 'held steady at' : dir > 0 ? `rose ${mag} to` : `fell ${mag} to`} NPR ${short(r.monthlyRevenue)}`
    : `Monthly revenue reached NPR ${short(r.monthlyRevenue)}`;
  const why = fitting.slice(0, 2).map((x) => x.text);
  const quiet = dir > 0 ? ', helped by word of mouth and returning customers' : dir < 0 ? ', as demand softened' : '';
  const line1 = why.length ? `${head}, driven by ${why.join(' and ')}.` : `${head}${before ? quiet : ''}.`;
  const deal = ev.effect.oneOff ? ` (including the ${inSentence(ev.title)}: NPR ${short(ev.effect.oneOff.revenue)} one-off)` : '';

  const gross = r.revenue - r.cogs - r.other;
  const gm = r.revenue > 0 ? gross / r.revenue : 0;
  let line2: string;
  if (r.bankrupt) line2 = `Cash ran out this quarter: costs of NPR ${short(r.fixed / 3 + r.marketing / 3)}/month outran gross profit before the business could catch up.`;
  else if (r.profit < 0)
    line2 = `A loss of NPR ${short(-r.profit)}${deal}: fixed costs and marketing (NPR ${short((r.fixed + r.marketing) / 3)}/month) outran a ${Math.round(gm * 100)}% gross margin. Runway: ${runwayText(r)}.`;
  else line2 = `A profit of NPR ${short(r.profit)}${deal} on a ${Math.round(gm * 100)}% gross margin${scenarioNote(sc, m)}.`;
  return [line1, line2];
}

function scenarioNote(sc: Scenario, m: MonthOut): string {
  if (sc.id === 'cafe') return `; waste ran at ${Math.round(m.stats.waste * 100)}% of stock`;
  if (sc.id === 'd2c') return m.stats.fresh > 0 ? `; each new customer cost NPR ${short(m.stats.cac)} to win` : '';
  return `; churn is ${(m.stats.churn * 100).toFixed(1)}% a month`;
}

/* ------------------------------------------------------------------ scorecard */

export type Grade = 'Unicorn-Ready' | 'Sustainable' | 'Surviving' | 'Cash Crunch';

export interface Scorecard {
  grade: Grade;
  valuation: number;
  lesson: string;
  totals: { revenue: number; profit: number; cash: number; trust: number; growth: number };
}

export function scorecard(s: GameState): Scorecard {
  const sc = SCENARIOS[s.scenario];
  const h = s.history;
  const first = h[0];
  const last = h.at(-1)!;
  const revenue = h.reduce((a, r) => a + r.revenue, 0);
  const profit = h.reduce((a, r) => a + r.profit, 0);
  const growth = last.revenue / Math.max(1, first.revenue);
  const margin = last.revenue > 0 ? last.profit / last.revenue : 0;
  const bankrupt = last.bankrupt;
  const valuation = bankrupt ? 0 : sc.annualBase(last) * sc.multiple({ trust: s.trust, growth, margin }) + Math.max(0, s.cash);

  let grade: Grade;
  if (bankrupt || (last.runway !== null && last.runway < 3)) grade = 'Cash Crunch';
  else if (valuation >= sc.unicorn && s.trust >= 65 && (last.runway === null || last.runway >= 12)) grade = 'Unicorn-Ready';
  else if ((last.profit >= 0 || last.runway === null || last.runway >= 12) && s.trust >= 50) grade = 'Sustainable';
  else grade = 'Surviving';

  return { grade, valuation, lesson: lesson(s, grade), totals: { revenue, profit, cash: s.cash, trust: s.trust, growth } };
}

function lesson(s: GameState, grade: Grade): string {
  const h = s.history;
  const sc = SCENARIOS[s.scenario];
  const avg = (f: (r: QuarterResult) => number) => h.reduce((a, r) => a + f(r), 0) / h.length;
  const leanShare = avg((r) => (r.decision.ops === 0 ? 1 : 0));
  const premiumLowTrust = h.some((r) => r.decision.price === 2 && r.trustStart < 55);
  const budgetShare = avg((r) => (r.decision.price === 0 ? 1 : 0));
  const mktShare = avg((r) => r.marketing / Math.max(1, r.revenue));
  const minTrust = Math.min(...h.map((r) => r.trustEnd));

  if (grade === 'Cash Crunch' && mktShare > 0.35)
    return 'You bought growth faster than the business could pay for it. Marketing above a third of revenue only works when each customer earns back what it cost to win, so check unit economics before you scale spend.';
  if (leanShare >= 0.5 && minTrust < 45)
    return 'Cutting quality saved cash this quarter and lost customers the next. Trust fell, and with it repeat business: lean operations work only while customers still feel the value.';
  if (premiumLowTrust && grade !== 'Unicorn-Ready')
    return 'Premium pricing needs earned trust. Charging more before customers believed in the product shrank demand; build quality and reputation first, then raise prices.';
  if (budgetShare >= 0.5 && grade !== 'Unicorn-Ready')
    return 'Budget pricing filled the pipeline but starved the margin. Gross margin is what pays rent, salaries and marketing: price for value, not just for volume.';
  if (grade === 'Cash Crunch')
    return 'Fixed costs outran gross profit for too long. Watch break-even and runway every quarter, and cut or delay fixed costs before the cash runs out, not after.';
  if (grade === 'Surviving')
    return 'You stayed alive but did not find a profitable engine. Find the one lever (price, retention or cost) that moves contribution margin most, and push it.';
  if (grade === 'Sustainable')
    return `A business that pays for itself is a real achievement. ${sc.pivot} The next step is growth that keeps the margin.`;
  return `You balanced growth, margin and trust. ${sc.pivot} Investors would take that story seriously.`;
}

/* ------------------------------------------------------------------ formatting */

/** NPR with Nepali digit grouping (12,50,000). */
export function npr(n: number): string {
  return `NPR ${Math.round(n).toLocaleString('en-IN')}`;
}
/** Short NPR: 85,000 / 12.5 lakh / 3.2 crore. */
export function short(n: number): string {
  const a = Math.abs(n);
  const sign = n < 0 ? '−' : '';
  if (a >= 1e7) return `${sign}${(a / 1e7).toFixed(a >= 1e8 ? 0 : 1)} crore`;
  if (a >= 1e5) return `${sign}${(a / 1e5).toFixed(a >= 1e6 ? 1 : 2).replace(/\.?0+$/, '')} lakh`;
  return `${sign}${Math.round(a).toLocaleString('en-IN')}`;
}
