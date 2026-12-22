/**
 * PitchReady: the pitch form, the report shape shared with /api/pitch-roast (worker/index.ts),
 * and a rule-of-thumb scorer the page uses when the AI is unreachable, slow or rate-limited.
 */

export type Field = 'name' | 'problem' | 'solution' | 'market' | 'revenue';
export type Pitch = Record<Field, string>;
export type Sub = 'clarity' | 'pain' | 'moat' | 'economics';

export interface Report {
  overall: number;
  scores: Record<Sub, number>;
  verdict: string;
  strengths: string[];
  redFlags: string[];
  questions: { q: string; prep: string }[];
}

export const FIELDS: { id: Field; label: string; hint: string; placeholder: string; rows: number }[] = [
  {
    id: 'name',
    label: 'Startup name & one-liner',
    hint: 'Name, then one sentence: what you do, for whom, and the result.',
    placeholder: 'e.g. KhataPal: a voice-first credit ledger that helps kirana shops collect udharo on time.',
    rows: 2,
  },
  {
    id: 'problem',
    label: 'Problem',
    hint: 'Who feels the pain, how often, and what it costs them today. Evidence beats adjectives.',
    placeholder: 'Who suffers, how often, what it costs them, and how you know (interviews, data, your own experience).',
    rows: 4,
  },
  {
    id: 'solution',
    label: 'Solution & differentiation',
    hint: 'What you built or will build, and why customers would pick it over what they use now.',
    placeholder: 'How it works, what customers use today instead, and why yours is hard to copy.',
    rows: 4,
  },
  {
    id: 'market',
    label: 'Target market & size (Nepal / Global)',
    hint: 'Your first customers, then the wider market. Show how you counted.',
    placeholder: 'First customer segment and how many there are, the market in Nepal, and any regional or global expansion.',
    rows: 3,
  },
  {
    id: 'revenue',
    label: 'Revenue model & unit economics',
    hint: 'Price, margin, cost to win a customer (CAC), what a customer is worth (LTV), payback.',
    placeholder: 'How you charge, price per unit or month, gross margin, CAC, LTV, months to pay back.',
    rows: 4,
  },
];

export const SUBS: { id: Sub; label: string; asks: string }[] = [
  { id: 'clarity', label: 'Clarity', asks: 'Could a stranger repeat it after one read?' },
  { id: 'pain', label: 'Market Pain', asks: 'Urgent, frequent and costly for a named customer?' },
  { id: 'moat', label: 'Moat', asks: 'Why can’t a competitor copy it in six months?' },
  { id: 'economics', label: 'Unit Economics', asks: 'Price, margin, CAC, LTV and payback, and are they plausible?' },
];

/** A fictional startup; the figures are invented for practice and add up on their own terms. */
export const SAMPLE: Pitch = {
  name: 'SajhaCold: pay-per-crate solar cold rooms that let Chitwan vegetable farmers sell when prices are good, not when produce is about to rot.',
  problem:
    'Tomato and cauliflower growers in Chitwan and Nawalpur harvest in the same few weeks, so wholesale prices crash at peak. With no storage nearby, they sell within a day or two at whatever traders offer. In 24 interviews with cooperative members, most said they dump-sell or throw away 15–25% of a peak harvest every season.',
  solution:
    'Shared 20-tonne solar-powered cold rooms at cooperative collection points. Farmers rent space by the crate and the day, booking by phone or a simple app, and see Kalimati wholesale prices before deciding when to sell. Unlike private cold stores near Kathmandu, we sit at the farm gate, charge by the crate instead of by the room, and sign five-year site agreements with cooperatives, which also sign up their members for us.',
  market:
    'First customers: about 3,000 growers in four Chitwan cooperatives. Nepal: around a dozen Terai vegetable pocket areas with tens of thousands of commercial growers; we estimate NPR 30 crore a year in storage fees if one room served every large cooperative. Later: fruit in the hills, then the border districts of Bihar and Uttar Pradesh.',
  revenue:
    'Rs 15 per crate per day, average stay 6 days. One room holds 1,200 crates; at 60% occupancy that is about Rs 3.2 lakh a month in fees against Rs 1.3 lakh running costs (about 60% gross margin). A room costs Rs 45 lakh, so payback is about 23 months. CAC is around Rs 300 per farmer because cooperatives do the sign-ups; a farmer who stays three seasons pays about Rs 9,000 in fees.',
};

export const overallOf = (s: Record<Sub, number>) => Math.round((s.clarity + s.pain + s.moat + s.economics) / 4);

export function readiness(score: number): { label: string; tone: 'good' | 'mid' | 'low' } {
  if (score >= 80) return { label: 'Investor-ready', tone: 'good' };
  if (score >= 65) return { label: 'Nearly ready', tone: 'good' };
  if (score >= 45) return { label: 'Needs work', tone: 'mid' };
  return { label: 'Early draft', tone: 'low' };
}

/* ------------------------------------------------------------ offline scorer */

const words = (s: string) => (s.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) ?? []).length;
const count = (s: string, re: RegExp) => (s.match(re) ?? []).length;
const has = (s: string, re: RegExp) => re.test(s);
// Keyword rules can't judge quality, so the estimate never claims more than 82 (an estimate is never "Investor-ready").
const clamp = (n: number) => Math.max(10, Math.min(82, Math.round(n)));

const NUMBER = /\d[\d,.]*\s*(%|percent|lakh|crore|k\b|m\b)?/gi;
const MONEY = /\b(rs\.?|npr|usd|inr)\s?\d|\$\s?\d|\d[\d,.]*\s*(lakh|crore)/i;
const EVIDENCE = /\b(interview(ed|s)?|survey(ed)?|spoke|talked|pilot(ed)?|waitlist|pre-?order|sign-?ups?|paying|customers? (said|told)|tested|trial)\b/i;
const FREQUENCY = /\b(every|daily|weekly|monthly|each (day|week|month|season|year)|per (day|week|month)|season(al)?|always|again and again)\b/i;
const COST = /\b(lose|loss|losses|waste|wasted|throw|dump|delay(ed|s)?|wait(ing)?|queue|expensive|cost(s|ly)?|overpay|fine|penalt|risk|miss(ed)?|stuck|unpaid)\b/i;
const WHO = /\b(farmers?|growers?|students?|parents?|shops?|shopkeepers?|owners?|smes?|retailers?|riders?|drivers?|patients?|families|workers?|teachers?|schools?|hotels?|restaurants?|cooperatives?|traders?|women|travellers?|tourists?|customers?|users?|businesses)\b/i;
const VERB = /\b(helps?|lets?|enables?|gives?|connects?|turns?|saves?|so that|for)\b/i;
const HYPE = /\b(revolutionary|disrupt\w*|world'?s first|game[- ]?chang\w*|synergy|uber for|next[- ]gen\w*|cutting[- ]edge|best in class)\b/gi;
const CONTRAST = /\b(unlike|instead of|compared (to|with)|competitors?|currently|today they|existing|alternatives?|incumbents?)\b/i;
const MOATS = /\b(network effects?|data|exclusive|partnerships?|contracts?|agreements?|patent\w*|licen[cs]\w*|switching costs?|community|brand|integrat\w*|proprietary|relationships?|distribution|cooperatives?|lock-?in|economies of scale|regulat\w*)\b/gi;
const NO_COMPETITION = /\bno (direct )?(competition|competitors?)\b/i;
const PRICE = /\b(price|priced|per (crate|unit|month|year|order|user|seat|kg|day)|subscription|commission|fee|charge[sd]?|markup|licen[cs]e)\b/i;

function scoreOf(p: Pitch): Record<Sub, number> {
  const all = Object.values(p).join(' ');
  const oneLiner = words(p.name);
  const problemWords = words(p.problem);

  let clarity = 30;
  clarity += oneLiner >= 8 && oneLiner <= 30 ? 20 : oneLiner >= 4 ? 8 : 0;
  if (has(p.name, VERB)) clarity += 10;
  if (has(p.name, WHO)) clarity += 6;
  clarity += problemWords >= 25 && problemWords <= 140 ? 14 : problemWords >= 10 ? 6 : 0;
  if (words(p.solution) >= 20) clarity += 8;
  clarity -= Math.min(16, count(all, HYPE) * 8);

  let pain = 22;
  if (has(p.problem, WHO)) pain += 12;
  if (has(p.problem, FREQUENCY)) pain += 12;
  if (has(p.problem, COST)) pain += 12;
  if (count(p.problem, NUMBER) > 0) pain += 12;
  if (has(all, EVIDENCE)) pain += 14;
  if (count(p.market, NUMBER) > 0) pain += 6;

  let moat = 20;
  if (has(p.solution, CONTRAST)) moat += 14;
  moat += Math.min(4, new Set((`${p.solution} ${p.market}`.match(MOATS) ?? []).map((m) => m.toLowerCase())).size) * 8;
  if (words(p.solution) >= 35) moat += 6;
  if (has(all, NO_COMPETITION)) moat -= 15;

  let economics = 15;
  if (has(p.revenue, MONEY)) economics += 15;
  economics += Math.min(4, count(p.revenue, NUMBER)) * 5;
  if (has(p.revenue, PRICE)) economics += 6;
  if (/\bcac\b|acquisition cost|cost to (win|acquire)/i.test(p.revenue)) economics += 10;
  if (/\bltv\b|lifetime|worth about|pays? about .* (in|over)/i.test(p.revenue)) economics += 8;
  if (/\bmargin|gross\b/i.test(p.revenue)) economics += 8;
  if (/\bpayback|pay(s)? back|break-?even\b/i.test(p.revenue)) economics += 8;

  return { clarity: clamp(clarity), pain: clamp(pain), moat: clamp(moat), economics: clamp(economics) };
}

const STRENGTH: Record<Sub, string> = {
  clarity: 'The one-liner is concrete: it names a customer and an outcome, so a listener can repeat it.',
  pain: 'The problem reads as real and recurring, with a named customer and signs of evidence behind it.',
  moat: 'You explain why customers would switch and point to assets a copycat would struggle to match.',
  economics: 'You put numbers on price, costs and payback, which lets an investor test the model instead of guessing.',
};
const FLAG: Record<Sub, string> = {
  clarity: 'The pitch is hard to repeat. Tighten the one-liner to what you do, for whom, and the result, with no buzzwords.',
  pain: 'The pain is asserted, not shown. Add how often it happens, what it costs the customer, and what interviews or data back it.',
  moat: 'Nothing stops a funded competitor copying this. Name the current alternative and what you will own: data, contracts, network or brand.',
  economics: 'The money side is thin. State price, gross margin, CAC, lifetime value and payback, even as clearly labelled estimates.',
};
/** For an area that already scores well: the next step up, not a criticism. */
const NEXT: Record<Sub, string> = {
  clarity: 'Clear on paper, but test it out loud: can a classmate repeat your one-liner word for word after hearing it once?',
  pain: 'The pain is described well; now show it in numbers from your own interviews or a pilot, not only estimates.',
  moat: 'Your edge is named, but say how it grows stronger with each customer, or a well-funded rival could still catch up.',
  economics: 'The numbers are there, but they rest on assumptions such as occupancy or retention. Show a worst case and what breaks first.',
};
const QUESTION: Record<Sub, { q: string; prep: string }> = {
  clarity: {
    q: 'In one sentence, who exactly is your first paying customer and what do they stop doing once they use you?',
    prep: 'Rehearse a 15-second answer naming one segment, one painful task and one measurable result.',
  },
  pain: {
    q: 'How many potential customers have you spoken to, and how many have paid or pre-committed?',
    prep: 'Bring interview counts, quotes and any deposits, sign-ups or letters of intent.',
  },
  moat: {
    q: 'If a large company or a funded rival copied this tomorrow, why would your customers stay with you?',
    prep: 'Show what you will own in 12 months that others cannot buy quickly: data, contracts, network or brand.',
  },
  economics: {
    q: 'What does it cost you to win one customer, and how many months until that customer pays it back?',
    prep: 'Prepare a one-page unit-economics sheet with your assumptions labelled and a worst case.',
  },
};
const EXTRA_Q = {
  q: 'What will you spend the next NPR 10 lakh on, and what milestone will it prove?',
  prep: 'Map the money to one or two milestones that de-risk the business for the next investor.',
};

export function heuristic(p: Pitch): Report {
  const scores = scoreOf(p);
  const ranked = (Object.keys(scores) as Sub[]).sort((a, b) => scores[b] - scores[a]);
  const overall = overallOf(scores);
  const weakest = ranked.slice(-3).reverse();
  const questions = weakest.map((k) => QUESTION[k]);
  if (scores[weakest[2]] >= 70) questions[2] = EXTRA_Q;
  const name = p.name.split(/[:\-–—,.]/)[0].trim().slice(0, 40) || 'This startup';
  const r = readiness(overall);
  const verdict =
    r.tone === 'good'
      ? `${name} has the bones of an investable pitch; sharpen ${label(ranked[3])} before you present it.`
      : r.tone === 'mid'
        ? `${name} is a promising draft, but ${label(ranked[3])} and ${label(ranked[2])} need work before an investor meeting.`
        : `${name} is still an early draft: build out ${label(ranked[3])} and ${label(ranked[2])} first.`;
  return {
    overall,
    scores,
    verdict,
    strengths: [STRENGTH[ranked[0]], STRENGTH[ranked[1]]],
    redFlags: [ranked[3], ranked[2]].map((k) => (scores[k] >= 70 ? NEXT[k] : FLAG[k])),
    questions,
  };
}

const label = (k: Sub) => SUBS.find((s) => s.id === k)!.label.toLowerCase();
