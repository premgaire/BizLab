/**
 * SimLab Startup Journey: a six-round venture simulation (one round = one month of trading).
 * Pure functions, no DOM: src/pages/toolkit/simlab/index.astro draws the interface and
 * worker/simlab.ts validates research snapshots with the tag lists below.
 *
 * Every decision exists from the start with a safe default, so Round 1 can be simulated in
 * seconds. Each round unlocks one group of decisions:
 *   1 identity, products, packaging tier   2 cost and price   3 launch budget
 *   4 udharo (credit) shock                5 people, SOP, safety   6 scale and tax
 * The model is deterministic: the same decisions always give the same month, so a class can
 * compare results. Numbers are realistic for Nepal but come from a teaching model.
 */

export const SIMLAB_KEY = 'bizlab_simlab_v2';
export const ENGINE_VERSION = 1;
export const ROUNDS = 6;

export type CategoryId = 'food' | 'beverage' | 'agri' | 'craft' | 'service' | 'digital' | 'eco';
export type Tier = 'basic' | 'standard' | 'premium';
export type AccentId = 'cobalt' | 'emerald' | 'amber' | 'rose' | 'violet' | 'slate';
export type Channel = 'social' | 'whatsapp' | 'maps' | 'hygiene' | 'packaging';
export type UdharoChoice = 'decline' | 'advance' | 'credit';
export type ScaleChoice = 'raise' | 'informal' | 'vat';

export interface Product {
  name: string;
  cost: number; // NPR per unit (COGS)
  price: number; // NPR per unit
  /** Market reference price and cost at creation; used for elasticity and quality checks. */
  ref: number;
  refCost: number;
}

export interface Decisions {
  name: string;
  niche: string;
  description: string;
  category: CategoryId;
  tier: Tier;
  accent: AccentId;
  products: Product[];
  budget: Record<Channel, number>;
  udharo: UdharoChoice;
  khata: boolean; // written credit record with a due date
  sop: boolean;
  safety: boolean;
  ownerDraw: boolean;
  scale: ScaleChoice;
  /** Monthly fixed costs (rent, wages, utilities): set when the venture is created, not edited. */
  fixed: number;
}

export interface Receivable { amount: number; round: number }

export interface RoundResult {
  round: number;
  units: number;
  revenue: number;
  cogs: number;
  packaging: number;
  marketing: number;
  fixed: number;
  oneOff: number;
  badDebt: number;
  profit: number;
  cashStart: number;
  cashIn: number;
  cashOut: number;
  cashEnd: number;
  creditSales: number;
  collected: number;
  ownerDraw: number;
  trustStart: number;
  trustEnd: number;
  margin: number; // weighted gross margin after packaging, 0–1
  breakEvenUnits: number | null;
  event: { title: string; text: string } | null;
  mistakes: MistakeTag[];
  strengths: StrengthTag[];
  voice: { quote: string; who: string };
  nudge: { text: string; label: string; href: string };
  receivables: Receivable[]; // still owed after this round
  decisions: Decisions; // frozen copy
}

export interface Venture {
  v: 2;
  engine: number;
  id: string; // random UUID for this venture (anonymous)
  ideaId?: string;
  createdAt: string;
  round: number; // next round to play: 1–6, 7 = finished
  cash: number;
  trust: number;
  receivables: Receivable[];
  decisions: Decisions;
  /** Decisions when the current round opened: the "before" side of each tradeoff strip. */
  base: Decisions;
  history: RoundResult[];
  shareResearch: boolean;
  /** Round 4–6 decisions the student has actually made (the Run button waits for them). */
  chosen: string[];
  /** UI only: the last round's results are on screen. */
  showResult?: boolean;
}

/* ------------------------------------------------------------------ tags (research) */

export const MISTAKES = {
  priced_below_cogs: 'Sold at least one product below its cost',
  thin_margin: 'Gross margin under 20%',
  price_tier_mismatch: 'Premium price with basic packaging',
  cut_quality: 'Cut unit cost far below the market (quality risk)',
  overspent_social: 'Put more than 60% of the budget into TikTok/Reels',
  no_marketing: 'Spent under a quarter of the launch budget',
  underinvested_hygiene: 'Too little spent on hygiene and safety',
  ignored_udharo: 'Gave 30-day credit with no written record',
  cash_crunch: 'Cash in hand went below zero',
  skipped_sop: 'No SOP when a key staff member left',
  pocketed_cash: 'Took owner cash while the buffer was thin',
  avoided_vat_b2b: 'Stayed informal and lost the corporate contract',
} as const;
export const STRENGTHS = {
  healthy_margin: 'Gross margin of 35% or more',
  profitable_month: 'Made a profit this month',
  balanced_channels: 'Spread the budget across three or more channels',
  invested_hygiene: 'Invested properly in hygiene and safety',
  negotiated_advance: 'Asked for a 50% advance on the big order',
  recorded_udharo: 'Gave credit with a written record and due date',
  built_sop: 'Wrote an SOP before staff left',
  registered_vat: 'Registered for PAN/VAT to win the contract',
  cash_buffer: 'Kept at least one month of fixed costs in cash',
  high_trust: 'Customer trust at 70 or above',
} as const;
export type MistakeTag = keyof typeof MISTAKES;
export type StrengthTag = keyof typeof STRENGTHS;
export const MISTAKE_TAGS = Object.keys(MISTAKES) as MistakeTag[];
export const STRENGTH_TAGS = Object.keys(STRENGTHS) as StrengthTag[];

/* ------------------------------------------------------------------ categories */

export interface Category {
  id: CategoryId;
  label: string;
  unit: string; // what one unit is called
  /** Monthly revenue at reference prices with neutral trust and no marketing. */
  baseRevenue: number;
  fixed: number; // rent, wages, utilities per month
  budget: number; // launch marketing budget per month (Round 3)
  startCash: number;
  elasticity: number;
  hygieneMatters: boolean;
  b2b: { client: string; noun: string }; // Round 4 credit order and Round 6 contract
  staff: string; // Round 5 event
  products: Omit<Product, 'ref' | 'refCost'>[];
  niche: string;
  description: string;
  /** 24×24 stroke icon (inline SVG path data). */
  icon: string;
}

export const CATEGORIES: Record<CategoryId, Category> = {
  food: {
    id: 'food', label: 'Food & snacks', unit: 'plates', baseRevenue: 250_000, fixed: 110_000, budget: 20_000, startCash: 150_000, elasticity: 1.4, hygieneMatters: true,
    b2b: { client: 'An IT office in Baneshwor', noun: 'staff lunch boxes' },
    staff: 'Your head cook got a work visa for Qatar and leaves this month.',
    products: [{ name: 'Chicken momo plate', cost: 95, price: 180 }, { name: 'Veg chowmein', cost: 60, price: 130 }, { name: 'Sel roti & aloo set', cost: 45, price: 110 }],
    niche: 'Students and office workers near a busy chowk',
    description: 'Fresh, hand-folded momo with a spicy tomato achar, served fast and clean.',
    icon: 'M4 12h16a8 8 0 0 1-16 0Z M8 8c0-1.5 1-1.5 1-3 M12 8c0-1.5 1-1.5 1-3 M16 8c0-1.5 1-1.5 1-3',
  },
  beverage: {
    id: 'beverage', label: 'Tea, coffee & drinks', unit: 'cups', baseRevenue: 180_000, fixed: 85_000, budget: 15_000, startCash: 120_000, elasticity: 1.5, hygieneMatters: true,
    b2b: { client: 'A co-working space in Jhamsikhel', noun: 'daily tea and coffee cups' },
    staff: 'Your best barista is leaving for a job in Malaysia.',
    products: [{ name: 'Masala milk tea', cost: 18, price: 40 }, { name: 'Ilam iced coffee', cost: 55, price: 160 }, { name: 'Lemon honey ginger', cost: 30, price: 90 }],
    niche: 'College students who want a cheap, cosy study spot',
    description: 'Strong Ilam tea and local coffee, with free Wi-Fi and a quiet corner to study.',
    icon: 'M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5V9Z M16 10h1.5a2.5 2.5 0 0 1 0 5H16 M8 3v3 M11 3v3',
  },
  agri: {
    id: 'agri', label: 'Fresh produce & agri', unit: 'orders', baseRevenue: 220_000, fixed: 80_000, budget: 15_000, startCash: 150_000, elasticity: 1.6, hygieneMatters: true,
    b2b: { client: 'A hotel group in Pokhara', noun: 'kg of fresh vegetables' },
    staff: 'Your sorting supervisor is leaving for foreign employment.',
    products: [{ name: 'Seasonal veg box (5 kg)', cost: 420, price: 700 }, { name: 'Organic tomatoes (1 kg)', cost: 45, price: 85 }, { name: 'Fresh mushrooms (500 g)', cost: 110, price: 190 }],
    niche: 'Busy families in Bharatpur who want farm-fresh vegetables',
    description: 'Vegetables picked the same morning from Chitwan farms and delivered by noon.',
    icon: 'M12 21V11 M12 11c0-4 3-7 8-7 0 5-3 8-8 7Z M12 13c0-3-2.5-5.5-7-5.5 0 4 2.5 6.5 7 5.5Z',
  },
  craft: {
    id: 'craft', label: 'Crafts, apparel & gifts', unit: 'pieces', baseRevenue: 200_000, fixed: 75_000, budget: 18_000, startCash: 140_000, elasticity: 1.1, hygieneMatters: false,
    b2b: { client: 'A trekking agency in Thamel', noun: 'branded gift sets for clients' },
    staff: 'Your most skilled weaver is moving abroad with her family.',
    products: [{ name: 'Dhaka topi', cost: 450, price: 850 }, { name: 'Allo-blend shawl', cost: 1_800, price: 3_200 }, { name: 'Felt keyring set', cost: 120, price: 300 }],
    niche: 'Tourists and diaspora buyers looking for authentic Nepali gifts',
    description: 'Handmade by women artisans in Palpa, with the maker’s name on every tag.',
    icon: 'M4 10h16v10H4z M12 10v10 M4 10l2-4h12l2 4 M12 6c-2-3-5-2-4 0 M12 6c2-3 5-2 4 0',
  },
  service: {
    id: 'service', label: 'Services & logistics', unit: 'jobs', baseRevenue: 240_000, fixed: 95_000, budget: 18_000, startCash: 140_000, elasticity: 1.0, hygieneMatters: false,
    b2b: { client: 'A dealership in Butwal', noun: 'service jobs for its customers' },
    staff: 'Your lead technician got a job offer in Japan.',
    products: [{ name: 'Doorstep bike servicing', cost: 650, price: 1_200 }, { name: 'Express repair visit', cost: 400, price: 800 }, { name: 'Annual care plan', cost: 2_000, price: 3_600 }],
    niche: 'Office workers who have no time to visit a workshop',
    description: 'Certified mechanics come to your home or office; you pay by QR after the job.',
    icon: 'M14.5 5.5a4 4 0 0 0 4.9 4.9l-8.6 8.6a2.1 2.1 0 0 1-3-3l8.6-8.6 M15 4l2 2',
  },
  digital: {
    id: 'digital', label: 'Apps & digital services', unit: 'subscriptions', baseRevenue: 200_000, fixed: 120_000, budget: 25_000, startCash: 200_000, elasticity: 1.2, hygieneMatters: false,
    b2b: { client: 'A district cooperative federation', noun: 'member licences' },
    staff: 'Your only full-stack developer is leaving for Australia.',
    products: [{ name: 'Monthly plan', cost: 90, price: 499 }, { name: 'Setup & training visit', cost: 900, price: 2_500 }, { name: 'Annual plan', cost: 900, price: 4_500 }],
    niche: 'Small shops that still keep records in notebooks',
    description: 'A simple Nepali-language app that works offline and sends SMS reminders.',
    icon: 'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z M11 18h2',
  },
  eco: {
    id: 'eco', label: 'Eco & recycled products', unit: 'packs', baseRevenue: 180_000, fixed: 70_000, budget: 15_000, startCash: 130_000, elasticity: 1.3, hygieneMatters: true,
    b2b: { client: 'A banquet hall in Narayanghat', noun: 'packs of plates for wedding season' },
    staff: 'Your press operator is leaving for work in Dubai.',
    products: [{ name: 'Sal-leaf plates (50)', cost: 250, price: 450 }, { name: 'Recycled tote bag', cost: 180, price: 350 }, { name: 'Home compost kit', cost: 700, price: 1_200 }],
    niche: 'Caterers and families planning weddings and pujas',
    description: 'Plastic-free plates pressed from sal leaves collected by community forest groups.',
    icon: 'M7 19H4.5l2.5-4.5 M17 19h2.5L17 14.5 M9 6l3-3 3 3 M12 3v6 M7.5 19h9 M6 12l-2 3 M18 12l2 3',
  },
};
export const CATEGORY_IDS = Object.keys(CATEGORIES) as CategoryId[];

export const TIERS: Record<Tier, { label: string; pack: number; refMult: number; repeat: number; trust: number; blurb: string }> = {
  basic: { label: 'Basic', pack: 0.01, refMult: 0.92, repeat: 0.28, trust: -2, blurb: 'Plain bag or plate, no label' },
  standard: { label: 'Standard', pack: 0.04, refMult: 1, repeat: 0.36, trust: 0, blurb: 'Clean branded sticker, sealed pack' },
  premium: { label: 'Premium Branded', pack: 0.09, refMult: 1.15, repeat: 0.4, trust: 1, blurb: 'Printed box, story card, gift-ready' },
};
export const ACCENTS: Record<AccentId, { label: string; hex: string; soft: string }> = {
  cobalt: { label: 'Cobalt', hex: '#1d4ed8', soft: '#eff6ff' },
  emerald: { label: 'Emerald', hex: '#047857', soft: '#ecfdf5' },
  amber: { label: 'Saffron', hex: '#b45309', soft: '#fffbeb' },
  rose: { label: 'Rhododendron', hex: '#be123c', soft: '#fff1f2' },
  violet: { label: 'Violet', hex: '#6d28d9', soft: '#f5f3ff' },
  slate: { label: 'Slate', hex: '#334155', soft: '#f1f5f9' },
};
export const CHANNELS: Record<Channel, { label: string; hint: string }> = {
  social: { label: 'TikTok / Reels', hint: 'Fast reach, weak loyalty' },
  whatsapp: { label: 'WhatsApp / word of mouth', hint: 'Slower, builds trust and repeat' },
  maps: { label: 'Google Maps / local search', hint: 'Steady walk-ins and calls' },
  hygiene: { label: 'Hygiene & PPE upgrade', hint: 'Gloves, caps, cleaning, safe storage' },
  packaging: { label: 'Packaging & presentation', hint: 'Labels, boxes, shelf display' },
};
export const CHANNEL_IDS = Object.keys(CHANNELS) as Channel[];

export const ROUND_INFO: { n: number; title: string; short: string; subjects: string }[] = [
  { n: 1, title: 'Identity, products & appearance', short: 'Identity', subjects: 'Marketing · Positioning' },
  { n: 2, title: 'Pricing & unit economics', short: 'Pricing', subjects: 'Accounting · Economics' },
  { n: 3, title: 'Launch channels & hygiene', short: 'Launch', subjects: 'Marketing · Operations' },
  { n: 4, title: 'Cash flow & the udharo shock', short: 'Udharo', subjects: 'Finance · Working capital' },
  { n: 5, title: 'People, SOPs & churn', short: 'People', subjects: 'HR · Management' },
  { n: 6, title: 'Scale, tax & strategy', short: 'Scale', subjects: 'Tax literacy · Strategy' },
];

/* ------------------------------------------------------------------ IdeaBank presets */

interface Preset { category: CategoryId; name: string; niche: string; description: string; products: Omit<Product, 'ref' | 'refCost'>[] }
/** Round 1 defaults for each IdeaBank idea (src/lib/ideabank.ts ids). */
export const IDEA_PRESETS: Record<string, Preset> = {
  'empty-backhaul': { category: 'service', name: 'PahadLoad', niche: 'Hill producers sending goods down to Narayanghat', description: 'Book space on trucks already returning from the hills, at half the price of a full hire.', products: [{ name: 'Shared load (per 100 kg)', cost: 700, price: 1_100 }, { name: 'Priority listing for fleets', cost: 200, price: 1_500 }] },
  'cod-cash-delay': { category: 'digital', name: 'CODCash', niche: 'Instagram and Facebook sellers waiting for COD money', description: 'Get your cash-on-delivery money the next day, with every parcel matched automatically.', products: [{ name: 'Next-day settlement (per 100 parcels)', cost: 300, price: 900 }, { name: 'Reconciliation plan (monthly)', cost: 150, price: 1_200 }] },
  'no-street-address': { category: 'digital', name: 'GharPin', niche: 'Courier companies and food delivery riders', description: 'A pinned, photo-verified location for every customer, so riders stop calling three times.', products: [{ name: 'Address lookups (per 1,000)', cost: 250, price: 1_500 }, { name: 'Courier dashboard (monthly)', cost: 400, price: 3_000 }] },
  'farm-gate-price': { category: 'agri', name: 'BazaarBhau', niche: 'Vegetable farmers in Chitwan cooperatives', description: 'Today’s wholesale prices by SMS before farmers load the tractor.', products: [{ name: 'Farmer SMS plan (monthly)', cost: 15, price: 50 }, { name: 'Input-seller listing', cost: 300, price: 1_500 }] },
  'post-harvest-loss': { category: 'agri', name: 'ChisoGhar', niche: 'Tomato and fruit growers near Dhading', description: 'Solar cold rooms near the farm: pay per crate, per day.', products: [{ name: 'Crate storage (per day)', cost: 12, price: 30 }, { name: 'Collection & sorting (per crate)', cost: 40, price: 90 }] },
  'kitchen-supply': { category: 'agri', name: 'KitchenTaja', niche: 'Restaurants and hotels in Lakeside, Pokhara', description: 'Graded vegetables at a fixed weekly price, delivered before 7 a.m.', products: [{ name: 'Daily veg crate (10 kg)', cost: 650, price: 950 }, { name: 'Weekly fixed-slot plan', cost: 500, price: 1_200 }] },
  'homestay-bookings': { category: 'digital', name: 'GaunStay', niche: 'Community homestays in Sirubari and Ghandruk', description: 'Real photos, real hosts and instant booking for village homestays.', products: [{ name: 'Homestay listing (monthly)', cost: 150, price: 1_000 }, { name: 'Booking commission (per stay)', cost: 60, price: 400 }] },
  'vetted-guides': { category: 'service', name: 'TrustTrail', niche: 'Independent trekkers in Thamel and Pokhara', description: 'Licensed, reviewed guides with an emergency contact plan for every trek.', products: [{ name: 'Guide day (booking)', cost: 2_200, price: 3_500 }, { name: 'Guide verification & training', cost: 1_500, price: 4_000 }] },
  'weekend-trips': { category: 'service', name: 'Weekend Bata', niche: 'Kathmandu families who want two-day getaways', description: 'One price for bus, stay and activities: Bandipur, Daman or Nuwakot this weekend.', products: [{ name: '2-day family package', cost: 9_500, price: 13_500 }, { name: 'Day hike with lunch', cost: 1_300, price: 2_200 }] },
  'vat-deadlines': { category: 'digital', name: 'KarSathi', niche: 'Small traders who miss VAT and filing dates', description: 'Reminders, bill scanning and a monthly VAT summary your accountant can use.', products: [{ name: 'Monthly plan', cost: 120, price: 799 }, { name: 'Accountant review add-on', cost: 900, price: 2_000 }] },
  'digital-udharo': { category: 'digital', name: 'Udharo Khata Plus', niche: 'Kirana shops that lose money to forgotten credit', description: 'Record udharo in seconds and send a polite SMS reminder with a QR payment link.', products: [{ name: 'Pro reminders (monthly)', cost: 60, price: 299 }, { name: 'Shop setup visit', cost: 400, price: 1_000 }] },
  'coop-records': { category: 'digital', name: 'SahakariBook', niche: 'Savings and credit cooperatives on paper registers', description: 'Member ledgers, loan schedules and reports, with training in the office.', products: [{ name: 'Annual licence', cost: 6_000, price: 25_000 }, { name: 'Setup & data entry', cost: 8_000, price: 20_000 }] },
  'parents-alone': { category: 'service', name: 'AamaBaba Care', niche: 'Families abroad with elderly parents in Nepal', description: 'Weekly nurse visits, medicine runs and a photo update to the family every Sunday.', products: [{ name: 'Monthly care plan', cost: 7_000, price: 12_000 }, { name: 'Hospital escort visit', cost: 1_200, price: 2_500 }] },
  'hospital-queues': { category: 'digital', name: 'OPD Token', niche: 'District hospitals with long OPD queues', description: 'Book an OPD token by phone and arrive at your time slot.', products: [{ name: 'Department licence (monthly)', cost: 2_000, price: 8_000 }, { name: 'Patient booking fee', cost: 5, price: 30 }] },
  'pharmacy-expiry': { category: 'digital', name: 'DawaTrack', niche: 'Neighbourhood pharmacies losing stock to expiry', description: 'Scan stock once and get a warning 60 days before anything expires.', products: [{ name: 'Monthly plan', cost: 150, price: 999 }, { name: 'Stock-count setup', cost: 1_000, price: 3_000 }] },
  'loksewa-prep': { category: 'digital', name: 'LokTayari', niche: 'Loksewa aspirants outside Kathmandu', description: 'Daily mock tests in Nepali, with ranked results and short video lessons.', products: [{ name: 'Monthly subscription', cost: 40, price: 299 }, { name: '3-month crash course', cost: 300, price: 1_999 }] },
  'school-fees': { category: 'digital', name: 'FeeSathi', niche: 'Small private schools chasing monthly fees', description: 'Fee reminders by SMS and QR payments that post straight to the school ledger.', products: [{ name: 'School licence (per month)', cost: 1_500, price: 6_000 }, { name: 'Setup & training', cost: 3_000, price: 10_000 }] },
  'recyclables-pickup': { category: 'eco', name: 'KabadiConnect', niche: 'Households in Bharatpur that want waste picked up', description: 'Book a scheduled pickup and get paid by QR for paper, plastic and metal.', products: [{ name: 'Sorted recyclables (per 100 kg)', cost: 1_800, price: 2_600 }, { name: 'Society pickup plan', cost: 900, price: 1_800 }] },
  'used-cooking-oil': { category: 'eco', name: 'TelFeri', niche: 'Restaurants and hotels that reuse frying oil', description: 'We collect used oil safely and sell it to soap and biodiesel makers.', products: [{ name: 'Used oil (per 20 L can)', cost: 900, price: 1_400 }, { name: 'Restaurant pickup plan', cost: 300, price: 800 }] },
  'leaf-plates': { category: 'eco', name: 'PatTapari', niche: 'Caterers planning weddings and pujas', description: 'Plastic-free plates pressed from sal leaves collected by community forest groups.', products: [{ name: 'Sal-leaf plates (50)', cost: 250, price: 450 }, { name: 'Areca bowls (50)', cost: 400, price: 700 }, { name: 'Wedding bulk pack (500)', cost: 2_300, price: 3_900 }] },
};

/* ------------------------------------------------------------------ creation */

const withRef = (p: Omit<Product, 'ref' | 'refCost'>): Product => ({ ...p, ref: p.price, refCost: p.cost });

export function defaultBudget(cat: Category): Record<Channel, number> {
  const b = cat.budget;
  const r = (x: number) => Math.round((b * x) / 500) * 500;
  const out = { social: 0, whatsapp: r(0.25), maps: r(0.15), hygiene: r(0.25), packaging: 0 };
  // Social takes the remainder, so rounding never pushes the total past the budget.
  out.social = Math.max(0, b - out.whatsapp - out.maps - out.hygiene);
  return out;
}

export function newDecisions(category: CategoryId, preset?: Preset): Decisions {
  const cat = CATEGORIES[category];
  return {
    name: preset?.name ?? '',
    niche: preset?.niche ?? cat.niche,
    description: preset?.description ?? cat.description,
    category,
    tier: 'standard',
    accent: 'cobalt',
    products: (preset?.products ?? cat.products).slice(0, 3).map(withRef),
    budget: defaultBudget(cat),
    udharo: 'advance',
    khata: true,
    sop: false,
    safety: false,
    ownerDraw: false,
    scale: 'raise',
    fixed: cat.fixed,
  };
}

/** Target net margin at the default decisions: thin but positive, so mistakes show quickly. */
const START_NET_MARGIN = 0.07;
/**
 * Calibrate fixed costs and starting cash to the venture's own default economics, so a
 * high-margin app and a low-margin food stall both start with a thin, positive month.
 */
export function calibrate(d: Decisions): { fixed: number; startCash: number } {
  const m = month({ ...d, fixed: 0 }, 1, 50);
  const gross = m.revenue - m.cogs - m.packaging - m.marketing;
  const fixed = Math.max(20_000, Math.round((gross - START_NET_MARGIN * m.revenue) / 1_000) * 1_000);
  const startCash = Math.max(50_000, Math.round((m.revenue * 0.5) / 5_000) * 5_000);
  return { fixed, startCash };
}

export function newVenture(id: string, category: CategoryId, ideaId?: string): Venture {
  const preset = ideaId ? IDEA_PRESETS[ideaId] : undefined;
  const cat = preset ? preset.category : category;
  const d = newDecisions(cat, preset);
  const cal = calibrate(d);
  d.fixed = cal.fixed;
  return {
    v: 2, engine: ENGINE_VERSION, id, ideaId: preset ? ideaId : undefined, createdAt: new Date().toISOString(),
    round: 1, cash: cal.startCash, trust: 50, receivables: [], decisions: d, base: clone(d), history: [], shareResearch: true, chosen: [],
  };
}

/** Switching category in Round 1 resets products and budget to that category's defaults. */
export function changeCategory(v: Venture, category: CategoryId): Venture {
  const fresh = newDecisions(category);
  const d = { ...v.decisions, category, products: fresh.products, budget: fresh.budget, niche: fresh.niche, description: fresh.description };
  const cal = calibrate(d);
  d.fixed = cal.fixed;
  return { ...v, ideaId: undefined, cash: cal.startCash, decisions: d, base: clone(d) };
}

/** Decisions each round needs the student to make before it can run. */
export const REQUIRED: Record<number, string[]> = { 4: ['udharo'], 5: ['sop', 'safety', 'ownerDraw'], 6: ['scale'] };
export const missingChoices = (v: Venture) => (REQUIRED[v.round] ?? []).filter((k) => !v.chosen.includes(`${v.round}:${k}`));

export const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

/* ------------------------------------------------------------------ the model */

const sq = (x: number) => Math.sqrt(Math.max(0, x) / 10_000);
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

export interface Month {
  unitsBy: number[];
  units: number;
  revenue: number;
  cogs: number;
  packaging: number;
  marketing: number;
  fixed: number;
  oneOff: number;
  repeat: number;
  b2bUnits: number;
  b2bRevenue: number;
  b2bCogs: number;
  creditSales: number; // part of revenue not received in cash this round
  margin: number;
  packPerUnit: number[];
  trustDelta: number;
  demandMult: number;
}

/** Price factor for one product: constant-elasticity demand around the market reference. */
export function priceFactor(p: Product, tier: Tier, e: number, priceMult = 1): number {
  const ref = p.ref * TIERS[tier].refMult;
  return clamp(Math.pow((p.price * priceMult) / ref, -e), 0.12, 2.2);
}

/** One month of trading for `round` with decisions `d`, starting from trust `trust0`. */
export function month(d: Decisions, round: number, trust0: number): Month {
  const cat = CATEGORIES[d.category];
  const tier = TIERS[d.tier];
  const b = d.budget;
  const n = d.products.length || 1;
  const avgRef = sum(d.products.map((p) => p.ref)) / n;
  const baseUnits = cat.baseRevenue / avgRef; // units a month at reference prices
  const reach = 1 + 0.32 * sq(b.social) + 0.2 * sq(b.whatsapp) + 0.18 * sq(b.maps);
  const repeat = clamp(tier.repeat + 0.05 * sq(b.hygiene) + 0.04 * sq(b.packaging) + 0.03 * sq(b.whatsapp) + (trust0 - 50) / 400, 0.1, 0.7);
  const trustF = 0.6 + (0.8 * trust0) / 100;
  const baseRepeat = 0.36; // standard tier at neutral trust: demand multiplier 1
  let demandMult = 1;
  let trustDelta = 0;
  let oneOff = 0;

  // Round events and the decisions that answer them.
  if (round === 5) {
    demandMult *= d.sop ? 0.97 : 0.85;
    trustDelta += d.sop ? -1 : -8;
    if (d.sop) oneOff += 3_000;
    if (d.safety) oneOff += 4_000;
    const goodHygiene = b.hygiene >= 3_000;
    trustDelta += d.safety && goodHygiene ? 6 : d.safety || goodHygiene ? 1 : -8;
  }
  const priceMult = round === 6 && d.scale === 'raise' ? 1.1 : 1;
  if (round === 6) {
    if (d.scale === 'raise') trustDelta += d.tier === 'premium' ? 0 : -2;
    if (d.scale === 'vat') { oneOff += 3_000; trustDelta += 3; }
  }

  const unitsBy = d.products.map((p) => Math.max(0, Math.round((baseUnits / n) * priceFactor(p, d.tier, cat.elasticity, priceMult) * reach * trustF * ((0.64 + repeat) / (0.64 + baseRepeat)) * demandMult)));
  const packPerUnit = d.products.map((p) => Math.round(p.ref * tier.pack));
  let revenue = sum(unitsBy.map((u, i) => u * d.products[i].price * priceMult));
  let cogs = sum(unitsBy.map((u, i) => u * d.products[i].cost));
  let packaging = sum(unitsBy.map((u, i) => u * packPerUnit[i]));

  // Bulk orders: Round 4 one-off (credit shock) and Round 6 recurring contract if VAT-registered.
  const avgPrice = sum(d.products.map((p) => p.price)) / n;
  const avgCost = sum(d.products.map((p) => p.cost)) / n;
  const avgPack = sum(packPerUnit) / n;
  let b2bUnits = 0;
  let creditSales = 0;
  if (round === 4 && d.udharo !== 'decline') {
    b2bUnits = Math.round(baseUnits * (d.udharo === 'advance' ? 0.24 : 0.3));
  }
  if (round === 6 && d.scale === 'vat') b2bUnits = Math.round(baseUnits * 0.4);
  const b2bPrice = Math.round(avgPrice * 0.95);
  const b2bRevenue = b2bUnits * b2bPrice;
  const b2bCogs = b2bUnits * (avgCost + avgPack);
  if (round === 4 && d.udharo === 'advance') creditSales = Math.round(b2bRevenue / 2);
  if (round === 4 && d.udharo === 'credit') creditSales = b2bRevenue;
  revenue += b2bRevenue;
  cogs += b2bUnits * avgCost;
  packaging += b2bUnits * avgPack;

  // Trust: hygiene, presentation, honest pricing and quality.
  trustDelta += 4 * sq(b.hygiene) + 2 * sq(b.packaging) + 2 * sq(b.whatsapp) + tier.trust - 1;
  if (cat.hygieneMatters && b.hygiene < 2_000) trustDelta -= 4;
  if (d.products.some((p) => p.price * priceMult > p.ref * tier.refMult * 1.3)) trustDelta -= 3;
  if (d.products.some((p) => p.cost < p.refCost * 0.7)) trustDelta -= 3;

  const units = sum(unitsBy) + b2bUnits;
  const marketing = sum(CHANNEL_IDS.map((c) => b[c]));
  const margin = revenue > 0 ? (revenue - cogs - packaging) / revenue : 0;
  return {
    unitsBy, units, revenue: Math.round(revenue), cogs: Math.round(cogs), packaging: Math.round(packaging), marketing, fixed: d.fixed, oneOff, repeat,
    b2bUnits, b2bRevenue, b2bCogs: Math.round(b2bCogs), creditSales, margin, packPerUnit, trustDelta, demandMult,
  };
}

/** Break-even units a month for the retail products at the current mix (null if contribution ≤ 0). */
export function breakEven(d: Decisions): number | null {
  const n = d.products.length || 1;
  const pack = d.products.map((p) => p.ref * TIERS[d.tier].pack);
  const contribution = sum(d.products.map((p, i) => p.price - p.cost - pack[i])) / n;
  if (contribution <= 0) return null;
  const marketing = sum(CHANNEL_IDS.map((c) => d.budget[c]));
  return Math.ceil((d.fixed + marketing) / contribution);
}

/** Unit margin after packaging, per product. */
export const unitMargin = (p: Product, tier: Tier) => p.price - p.cost - Math.round(p.ref * TIERS[tier].pack);

/** Run the current round: returns the result and the venture after it. */
export function runRound(v: Venture): { result: RoundResult; next: Venture } {
  const d = v.decisions;
  const round = v.round;
  const cat = CATEGORIES[d.category];
  const m = month(d, round, v.trust);

  // Collections due this round (Round 4 credit and advance balances).
  let collected = 0;
  let badDebt = 0;
  const still: Receivable[] = [];
  for (const r of v.receivables) {
    if (r.round === round) collected += r.amount;
    else if (r.round < 0 && round === 6) badDebt += r.amount; // never collected: written off at the end
    else still.push(r);
  }
  const owed: Receivable[] = [];
  if (round === 4 && m.creditSales > 0) {
    if (d.udharo === 'advance') owed.push({ amount: m.creditSales, round: 5 });
    else if (d.khata) {
      owed.push({ amount: Math.round(m.creditSales * 0.9), round: 5 });
      owed.push({ amount: m.creditSales - Math.round(m.creditSales * 0.9), round: 6 });
    } else {
      const a = Math.round(m.creditSales * 0.5);
      const b = Math.round(m.creditSales * 0.25);
      owed.push({ amount: a, round: 5 }, { amount: b, round: 6 }, { amount: m.creditSales - a - b, round: -1 });
    }
  }
  const ownerDraw = round === 5 && d.ownerDraw ? 10_000 : 0;
  const profit = m.revenue - m.cogs - m.packaging - m.marketing - m.fixed - m.oneOff - badDebt;
  const cashIn = m.revenue - m.creditSales + collected;
  const cashOut = m.cogs + m.packaging + m.marketing + m.fixed + m.oneOff + ownerDraw;
  const cashEnd = v.cash + cashIn - cashOut;
  const trustEnd = Math.round(clamp(v.trust + m.trustDelta, 0, 100));

  const tagsIn = { d, round, m, profit, cashEnd, trustEnd, cat };
  const mistakes = mistakesOf(tagsIn);
  const strengths = strengthsOf(tagsIn);
  const result: RoundResult = {
    round, units: m.units, revenue: m.revenue, cogs: m.cogs, packaging: m.packaging, marketing: m.marketing, fixed: m.fixed, oneOff: m.oneOff, badDebt,
    profit, cashStart: v.cash, cashIn, cashOut, cashEnd, creditSales: m.creditSales, collected, ownerDraw, trustStart: v.trust, trustEnd,
    margin: m.margin, breakEvenUnits: breakEven(d), event: eventOf(d, round), mistakes, strengths,
    voice: voiceOf(d, round, m, trustEnd - v.trust), nudge: nudgeOf(round, mistakes), receivables: [...still, ...owed], decisions: clone(d),
  };
  const next: Venture = {
    ...v, round: round + 1, cash: cashEnd, trust: trustEnd, receivables: result.receivables, history: [...v.history, result], base: clone(d), decisions: clone(d),
  };
  return { result, next };
}

/** A what-if month for the tradeoff strips and live estimate (no state change). */
export function preview(v: Venture, d: Decisions) {
  const m = month(d, v.round, v.trust);
  const profit = m.revenue - m.cogs - m.packaging - m.marketing - m.fixed - m.oneOff;
  const cashNow = m.revenue - m.creditSales - m.cogs - m.packaging - m.marketing - m.fixed - m.oneOff - (v.round === 5 && d.ownerDraw ? 10_000 : 0);
  return { ...m, profit, cashNow };
}

/* ------------------------------------------------------------------ events, tags, stories */

export function eventOf(d: Decisions, round: number): { title: string; text: string } | null {
  const cat = CATEGORIES[d.category];
  const p = round === 4 || round === 6 ? Math.round((sum(d.products.map((x) => x.price)) / (d.products.length || 1)) * 0.95) : 0;
  if (round === 4) return { title: 'A big order on udharo', text: `${cat.b2b.client} wants a bulk order of ${cat.b2b.noun} at NPR ${p.toLocaleString('en-IN')} each, and asks to pay in 30 days. You must buy the materials now.` };
  if (round === 5) return { title: 'A key person leaves, and a review goes viral', text: `${cat.staff} The same week, a customer posts a video review of your hygiene and safety.` };
  if (round === 6) return { title: 'A corporate contract needs a VAT bill', text: `${cat.b2b.client} offers a monthly contract, but its finance team can only pay against a PAN/VAT bill.` };
  return null;
}

interface TagInput { d: Decisions; round: number; m: Month; profit: number; cashEnd: number; trustEnd: number; cat: Category }

function mistakesOf({ d, round, m, cashEnd, cat }: TagInput): MistakeTag[] {
  const out: MistakeTag[] = [];
  const b = d.budget;
  const total = sum(CHANNEL_IDS.map((c) => b[c]));
  if (round >= 2) {
    if (d.products.some((p) => unitMargin(p, d.tier) < 0)) out.push('priced_below_cogs');
    else if (m.margin < 0.2) out.push('thin_margin');
    const avgRatio = sum(d.products.map((p) => p.price / p.ref)) / (d.products.length || 1);
    if (d.tier === 'basic' && avgRatio > 1.2) out.push('price_tier_mismatch');
    if (d.products.some((p) => p.cost < p.refCost * 0.7)) out.push('cut_quality');
  }
  if (round >= 3) {
    if (total > 0 && b.social / total > 0.6) out.push('overspent_social');
    if (total < cat.budget * 0.25) out.push('no_marketing');
    if (cat.hygieneMatters && b.hygiene < 2_000 && round !== 5) out.push('underinvested_hygiene');
  }
  if (round === 4 && d.udharo === 'credit' && !d.khata) out.push('ignored_udharo');
  if (round === 5) {
    if (!d.sop) out.push('skipped_sop');
    if (!d.safety && b.hygiene < 3_000) out.push('underinvested_hygiene');
    if (d.ownerDraw && cashEnd < d.fixed) out.push('pocketed_cash');
  }
  if (round === 6 && d.scale === 'informal') out.push('avoided_vat_b2b');
  if (cashEnd < 0) out.push('cash_crunch');
  return out;
}

function strengthsOf({ d, round, m, profit, cashEnd, trustEnd }: TagInput): StrengthTag[] {
  const out: StrengthTag[] = [];
  const b = d.budget;
  const total = sum(CHANNEL_IDS.map((c) => b[c]));
  if (round >= 2 && m.margin >= 0.35 && !d.products.some((p) => unitMargin(p, d.tier) < 0)) out.push('healthy_margin');
  if (profit > 0) out.push('profitable_month');
  if (round >= 3 && total > 0 && CHANNEL_IDS.filter((c) => b[c] > 0).length >= 3 && CHANNEL_IDS.every((c) => b[c] / total <= 0.5)) out.push('balanced_channels');
  if ((round >= 3 && round !== 5 && b.hygiene >= 4_000) || (round === 5 && d.safety && b.hygiene >= 3_000)) out.push('invested_hygiene');
  if (round === 4 && d.udharo === 'advance') out.push('negotiated_advance');
  if (round === 4 && d.udharo === 'credit' && d.khata) out.push('recorded_udharo');
  if (round === 5 && d.sop) out.push('built_sop');
  if (round === 6 && d.scale === 'vat') out.push('registered_vat');
  if (cashEnd >= d.fixed) out.push('cash_buffer');
  if (trustEnd >= 70) out.push('high_trust');
  return out;
}

const BBA = '/academics/courses/entrepreneurship-innovation-bba';
/** Advisor nudges: one per mistake, plus a default per round. Every href is a page on this site. */
const NUDGES: Record<MistakeTag, { text: string; label: string; href: string }> = {
  priced_below_cogs: { text: 'Every sale below cost makes the hole deeper. Write down the full cost of each item, packaging included, before you set a price.', label: 'SME Reset Day 3: Know your real cost', href: '/toolkit/sme-reset/#day-3' },
  thin_margin: { text: 'A thin margin leaves nothing for rent, wages or a bad month. Check contribution per unit, then price for value.', label: 'Textbook: Unit economics', href: `${BBA}/unit-economics/` },
  price_tier_mismatch: { text: 'Customers judge the price by what they see. A premium price in a plain bag feels like a cheat.', label: 'SME Reset Day 4: Price for value', href: '/toolkit/sme-reset/#day-4' },
  cut_quality: { text: 'Cheaper ingredients raise margin for a month and lower trust for a year.', label: 'Case: Kaffeine Café', href: '/cases/kaffeine-cafe-kathmandu/' },
  overspent_social: { text: 'Reels bring a crowd once. WhatsApp groups and Google Maps reviews bring them back.', label: 'Textbook: Social commerce', href: `${BBA}/social-commerce/` },
  no_marketing: { text: 'Saving the whole budget keeps cash, but nobody new hears about you. Test small amounts on two channels.', label: 'Textbook: Growth hacking', href: `${BBA}/growth-hacking/` },
  underinvested_hygiene: { text: 'One video of a dirty counter can undo a month of marketing. Hygiene is part of the product.', label: 'SME Reset Day 1: Clean and safe shop', href: '/toolkit/sme-reset/#day-1' },
  ignored_udharo: { text: 'Credit without a written due date is a gift you did not mean to give. Record every udharo with a date and a reminder.', label: 'SME Reset Day 5: Udharo lines that work', href: '/toolkit/sme-reset/#day-5' },
  cash_crunch: { text: 'Profit is an opinion; cash is a fact. You can be profitable on paper and still miss rent.', label: 'Textbook: Cash flow and break-even', href: `${BBA}/cash-flow-and-break-even/` },
  skipped_sop: { text: 'When the recipe lives in one person’s head, it leaves with them. A one-page SOP keeps quality steady.', label: 'Case: KFC Nepal’s standard recipes', href: '/cases/kfc-nepal-internal-analysis/' },
  pocketed_cash: { text: 'Pay yourself a fixed salary, not whatever is left in the drawer, and keep a month of costs in reserve.', label: 'SME Reset Day 7: The owner comes first', href: '/toolkit/sme-reset/#day-7' },
  avoided_vat_b2b: { text: 'Staying informal saved a fee and cost a contract. Corporate buyers need a VAT bill to claim their input tax.', label: 'SME Reset Day 6: Tax as a growth tool', href: '/toolkit/sme-reset/#day-6' },
};
const ROUND_NUDGE: Record<number, { text: string; label: string; href: string }> = {
  1: { text: 'Good start. Next, check that each product’s price covers its real cost with room to spare.', label: 'Textbook: A compelling value proposition', href: `${BBA}/compelling-value-proposition/` },
  2: { text: 'Margins look workable. Now watch break-even: how many units a month pay for rent, wages and marketing?', label: 'Textbook: Cash flow and break-even', href: `${BBA}/cash-flow-and-break-even/` },
  3: { text: 'A balanced launch. Track which channel actually brings paying customers, then move money there.', label: 'Textbook: Growth hacking', href: `${BBA}/growth-hacking/` },
  4: { text: 'You protected your cash. Big orders are only good news when the money arrives.', label: 'Textbook: Burn rate and runway', href: `${BBA}/burn-rate-and-runway/` },
  5: { text: 'Systems beat heroes. Your SOP and safety habits kept quality steady through a hard month.', label: 'Case: Hamro Bhandari restaurant', href: '/cases/hamro-bhandari-restaurant-naudanda/' },
  6: { text: 'You are ready to grow. Read how Nepali ventures scale without losing what made them special.', label: 'Textbook: Scaling and growth', href: `${BBA}/scaling-and-growth/` },
};
export function nudgeOf(round: number, mistakes: MistakeTag[]) {
  return mistakes.length ? NUDGES[mistakes[0]] : ROUND_NUDGE[round];
}

function voiceOf(d: Decisions, round: number, m: Month, trustChange: number): { quote: string; who: string } {
  const who = ['Regular customer, Bharatpur', 'First-time buyer, Pokhara', 'Office worker, Baneshwor', 'Student, Kirtipur', 'Customer review on Google Maps'][round % 5];
  const p = d.products[0]?.name.toLowerCase() ?? 'product';
  if (round === 4 && d.udharo === 'credit') return { quote: 'Of course we’ll pay. Our accounts team just needs a few more weeks.', who: 'Purchase officer, corporate client' };
  if (round === 5 && !d.sop) return { quote: `The ${p} tasted different this week. Is the old cook gone?`, who };
  if (round === 6 && d.scale === 'vat') return { quote: 'Now that you issue a VAT bill, we can add you to our approved supplier list.', who: 'Finance manager, corporate client' };
  if (d.tier === 'basic' && trustChange < 0) return { quote: `It was fine, but the plastic bag tore on the way home. I’ll try somewhere else next time.`, who };
  if (d.products.some((x) => x.price > x.ref * TIERS[d.tier].refMult * 1.3)) return { quote: `Nice ${p}, but for that price I expected more.`, who };
  if (d.tier === 'premium' && trustChange >= 0) return { quote: 'The packaging looked like a gift. I sent a photo to my didi.', who };
  if (trustChange >= 3) return { quote: `Clean place, friendly staff, and the ${p} was worth every rupee. I’ve told my friends.`, who };
  if (m.margin < 0.15) return { quote: `So cheap! I bought three ${p}s. How do you even make money?`, who };
  return { quote: `Good ${p}. I’ll come back if it stays this good.`, who };
}

/* ------------------------------------------------------------------ tradeoff strips */

export type Tone = 'good' | 'bad' | 'neutral';
export interface Strip { lead: string; chips: { text: string; tone: Tone }[] }

const npr = (x: number) => `NPR ${Math.round(Math.abs(x)).toLocaleString('en-IN')}`;
const signed = (x: number) => `${x >= 0 ? '+' : '−'}${npr(x)}`;
const pct = (x: number) => `${x >= 0 ? '+' : '−'}${Math.abs(Math.round(x * 100))}%`;

/** "Change X → see Y" for one control, comparing `d` with the round's starting decisions. */
export function tradeoff(v: Venture, d: Decisions, control: string): Strip | null {
  const base = v.base;
  const cat = CATEGORIES[d.category];
  const now = preview(v, d);
  const before = preview(v, base);
  const [kind, arg] = control.split(':');
  const chips: Strip['chips'] = [];
  const profitChip = () => {
    const dp = now.profit - before.profit;
    if (Math.abs(dp) >= 50) chips.push({ text: `${signed(dp)} est. profit/month`, tone: dp >= 0 ? 'good' : 'bad' });
  };

  if (kind === 'price' || kind === 'cost') {
    const i = Number(arg);
    const p = d.products[i];
    const p0 = base.products[i];
    if (!p || !p0) return null;
    const dv = kind === 'price' ? p.price - p0.price : p.cost - p0.cost;
    if (dv === 0) {
      if (kind === 'cost') return null; // the price strip already shows the margin
      return { lead: `${npr(unitMargin(p, d.tier))} margin/unit`, chips: [{ text: `Break-even ${breakEven(d) ?? '—'} ${cat.unit}/month`, tone: 'neutral' }] };
    }
    const dm = unitMargin(p, d.tier) - unitMargin(p0, base.tier);
    chips.push({ text: `${signed(dm)} margin/unit`, tone: dm >= 0 ? 'good' : 'bad' });
    if (kind === 'price') {
      const u0 = before.unitsBy[i] || 0;
      const u1 = now.unitsBy[i] || 0;
      if (u0 > 0) chips.push({ text: `${pct(u1 / u0 - 1)} est. volume`, tone: u1 >= u0 ? 'good' : 'bad' });
      const ratio = p.price / (p.ref * TIERS[d.tier].refMult);
      if (ratio > 1.3) chips.push({ text: 'Overpriced for this packaging: trust risk', tone: 'bad' });
      else if (ratio > 1.08) chips.push({ text: '+Premium signal', tone: 'neutral' });
      else if (ratio < 0.85) chips.push({ text: 'Budget signal: price war risk', tone: 'neutral' });
    } else if (p.cost < p.refCost * 0.7) chips.push({ text: 'Quality risk: −3 trust', tone: 'bad' });
    if (unitMargin(p, d.tier) < 0) chips.push({ text: 'Below cost: every sale loses money', tone: 'bad' });
    profitChip();
    return { lead: `${dv >= 0 ? '+' : '−'}${npr(dv)} ${kind}`, chips };
  }
  if (kind === 'tier') {
    if (d.tier === base.tier) return null;
    const t = TIERS[d.tier];
    const t0 = TIERS[base.tier];
    const avgRef = sum(d.products.map((p) => p.ref)) / (d.products.length || 1);
    const dPack = Math.round(avgRef * (t.pack - t0.pack));
    chips.push({ text: dPack <= 0 ? `+${npr(dPack)} saved/unit` : `−${npr(dPack)} packaging/unit`, tone: dPack <= 0 ? 'good' : 'bad' });
    chips.push({ text: `${pct(t.repeat / t0.repeat - 1)} repeat rate`, tone: t.repeat >= t0.repeat ? 'good' : 'bad' });
    chips.push(d.tier === 'basic' ? { text: '+Complaint risk', tone: 'bad' } : d.tier === 'premium' ? { text: '+Premium signal: room to price higher', tone: 'good' } : { text: 'Trusted, neutral look', tone: 'neutral' });
    profitChip();
    return { lead: `${t.label} tier`, chips };
  }
  if (kind === 'budget') {
    const c = arg as Channel;
    const dv = d.budget[c] - base.budget[c];
    if (dv === 0) return null;
    if (c === 'hygiene') chips.push({ text: dv > 0 ? '+Trust, +repeat, −complaint risk' : '+Complaint risk, −repeat', tone: dv > 0 ? 'good' : 'bad' });
    else if (c === 'packaging') chips.push({ text: dv > 0 ? '+Repeat rate, +trust' : '−Repeat rate', tone: dv > 0 ? 'good' : 'bad' });
    else {
      const du = now.units - before.units;
      chips.push({ text: `${du >= 0 ? '+' : '−'}${Math.abs(du).toLocaleString('en-IN')} est. ${cat.unit}/month`, tone: du >= 0 ? 'good' : 'bad' });
      if (c === 'social') chips.push({ text: dv > 0 ? 'Fast reach, weak loyalty' : 'Less reach', tone: 'neutral' });
      if (c === 'whatsapp') chips.push({ text: dv > 0 ? '+Trust and repeat' : '−Trust building', tone: dv > 0 ? 'good' : 'bad' });
    }
    chips.push({ text: `${signed(-dv)} cash this month`, tone: dv <= 0 ? 'good' : 'bad' });
    profitChip();
    return { lead: `${dv >= 0 ? '+' : '−'}${npr(dv)} ${CHANNELS[c].label}`, chips };
  }
  if (kind === 'udharo' || kind === 'khata') {
    const m = now;
    if (d.udharo === 'decline') return { lead: 'Decline the order', chips: [{ text: 'No extra revenue', tone: 'bad' }, { text: 'Cash stays safe', tone: 'good' }] };
    chips.push({ text: `+${npr(m.b2bRevenue)} paper revenue`, tone: 'good' });
    chips.push({ text: `${signed(m.b2bRevenue - m.creditSales - m.b2bCogs)} immediate cash`, tone: m.b2bRevenue - m.creditSales - m.b2bCogs >= 0 ? 'good' : 'bad' });
    if (d.udharo === 'credit') chips.push(d.khata ? { text: 'Written due date: about 90% paid next month', tone: 'neutral' } : { text: 'No record: a quarter may never be paid', tone: 'bad' });
    else chips.push({ text: 'Half now, half next month; 20% smaller order', tone: 'neutral' });
    return { lead: d.udharo === 'credit' ? 'Accept 30-day credit' : 'Ask for a 50% advance', chips };
  }
  if (kind === 'sop') return d.sop ? { lead: 'Write a 1-page SOP', chips: [{ text: '−NPR 3,000 now', tone: 'bad' }, { text: 'Staff loss costs ~3% of sales, not 15%', tone: 'good' }] } : { lead: 'Skip the SOP', chips: [{ text: '+NPR 3,000 kept', tone: 'good' }, { text: 'Staff loss: −15% sales, −8 trust', tone: 'bad' }] };
  if (kind === 'safety') return d.safety ? { lead: 'Buy safety gear', chips: [{ text: '−NPR 4,000 now', tone: 'bad' }, { text: d.budget.hygiene >= 3_000 ? 'Viral review turns positive: +6 trust' : 'Review is neutral (raise hygiene budget for more)', tone: 'good' }] } : { lead: 'Skip safety gear', chips: [{ text: '+NPR 4,000 kept', tone: 'good' }, { text: d.budget.hygiene >= 3_000 ? 'Review is only neutral' : 'Review goes bad: −8 trust', tone: 'bad' }] };
  if (kind === 'ownerDraw') return d.ownerDraw ? { lead: 'Take NPR 10,000 for yourself', chips: [{ text: '−NPR 10,000 cash', tone: 'bad' }, { text: 'Profit unchanged: drawings are not an expense', tone: 'neutral' }] } : { lead: 'Leave the cash in the business', chips: [{ text: 'Bigger cash buffer', tone: 'good' }] };
  if (kind === 'scale') {
    if (d.scale === 'raise') return { lead: 'Raise prices 10%', chips: [{ text: '+10% margin per sale', tone: 'good' }, { text: `${pct(Math.pow(1.1, -cat.elasticity) - 1)} est. volume`, tone: 'bad' }, ...(d.tier === 'premium' ? [] : [{ text: '−2 trust', tone: 'bad' as Tone }])] };
    if (d.scale === 'informal') return { lead: 'Stay informal', chips: [{ text: 'No fees or paperwork', tone: 'good' }, { text: 'Corporate contract lost', tone: 'bad' }, { text: 'Growth capped', tone: 'bad' }] };
    return { lead: 'Register for PAN/VAT', chips: [{ text: `+${npr(now.b2bRevenue)} contract revenue`, tone: 'good' }, { text: '−NPR 3,000/month accountant', tone: 'bad' }, { text: '+3 trust: formal bills', tone: 'good' }] };
  }
  return null;
}

/* ------------------------------------------------------------------ summaries */

export function totals(v: Venture) {
  const h = v.history;
  return {
    revenue: sum(h.map((r) => r.revenue)),
    profit: sum(h.map((r) => r.profit)),
    cash: v.cash,
    trust: v.trust,
    mistakes: h.flatMap((r) => r.mistakes),
    strengths: h.flatMap((r) => r.strengths),
  };
}

/** Plain-text progress summary for an assignment or WhatsApp. */
export function summaryText(v: Venture, url: string): string {
  const d = v.decisions;
  const t = totals(v);
  const lines = [
    `🚀 SimLab Startup Journey: ${d.name || 'My venture'} (${CATEGORIES[d.category].label})`,
    `Niche: ${d.niche}`,
    `Rounds done: ${v.history.length}/${ROUNDS}`,
    ...v.history.map((r) => `R${r.round} ${ROUND_INFO[r.round - 1].short}: profit ${signed(r.profit)} · cash ${r.cashEnd < 0 ? '−' : ''}${npr(r.cashEnd)} · trust ${r.trustEnd}`),
    `Total profit: ${signed(t.profit)} · Cash in hand: ${t.cash < 0 ? '−' : ''}${npr(t.cash)} · Trust: ${t.trust}/100`,
  ];
  const ms = [...new Set(t.mistakes)].map((m) => MISTAKES[m]);
  const ss = [...new Set(t.strengths)].map((s) => STRENGTHS[s]);
  if (ss.length) lines.push(`Did well: ${ss.slice(0, 4).join('; ')}`);
  if (ms.length) lines.push(`Learned the hard way: ${ms.slice(0, 4).join('; ')}`);
  lines.push(`Try it: ${url}`);
  return lines.join('\n');
}

/** Snapshot sent to /api/simlab/record when the student allows it. Decisions only; no free text. */
export function researchPayload(v: Venture, r: RoundResult, respondentId: string) {
  const d = r.decisions;
  const decisions = {
    tier: d.tier,
    products: d.products.map((p) => ({ cost: p.cost, price: p.price, ref: p.ref, refCost: p.refCost })),
    budget: d.budget,
    udharo: d.udharo,
    khata: d.khata,
    sop: d.sop,
    safety: d.safety,
    ownerDraw: d.ownerDraw,
    scale: d.scale,
    idea: v.ideaId ?? null,
  };
  return {
    respondentId, ventureId: v.id, engine: ENGINE_VERSION, sector: d.category, round: r.round, decisions,
    cash: r.cashEnd, profit: r.profit, trust: r.trustEnd, mistakes: r.mistakes, strengths: r.strengths,
  };
}

/** Load and sanity-check a stored venture; anything unexpected starts fresh. */
export function parseVenture(raw: string | null): Venture | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Venture;
    if (v?.v !== 2 || !CATEGORIES[v.decisions?.category] || !Array.isArray(v.history) || typeof v.round !== 'number' || typeof v.decisions.fixed !== 'number') return null;
    if (!Array.isArray(v.chosen)) v.chosen = [];
    return v;
  } catch {
    return null;
  }
}

/**
 * Optional hook for a real product photo (Unsplash, Workers AI, R2…). Not used yet: the preview
 * card draws an inline SVG icon so the page stays light. To enable, return an image URL here
 * (fetched through a Worker route that holds any API key) and let the page show it when present.
 */
export async function fetchProductPhoto(_query: string): Promise<string | null> {
  // Example: const r = await fetch(`/api/simlab/photo?q=${encodeURIComponent(_query)}`); return r.ok ? (await r.json()).url : null;
  return null;
}
