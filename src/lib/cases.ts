import { getCollection, type CollectionEntry } from 'astro:content';

export type Case = CollectionEntry<'cases'>;

/** Published cases only in production; every case (including drafts) in `astro dev`. */
export async function getCases(): Promise<Case[]> {
  const all = await getCollection('cases');
  const visible = import.meta.env.PROD ? all.filter((c) => c.data.published) : all;
  return visible.sort((a, b) => a.data.title.localeCompare(b.data.title));
}

export async function getPublishedCount(): Promise<number> {
  return (await getCollection('cases')).filter((c) => c.data.published).length;
}

const rules = <T extends string>(text: string, table: [RegExp, T][], fallback: T): T =>
  table.find(([re]) => re.test(text))?.[1] ?? fallback;

/** Broad sector used by the library filter (the frontmatter keeps the detailed label). */
export function sector(c: Case): string {
  const t = `${c.data.industry} ${c.data.company}`;
  return rules(
    t,
    [
      [/macro|services trade|economy/i, 'Economy & Policy'],
      [/fintech|technology|internet|software|saas|semiconductor|telecom|isp|ai\b/i, 'Technology & Fintech'],
      [/hospitality|hotel|lodge|tourism|restaurant|caf|food service|quick-service/i, 'Hospitality & Food Service'],
      [/beverage|distiller|agri|nutraceutical|food/i, 'Food, Beverage & Agri'],
      [/e-commerce|retail|grocery|consumer goods/i, 'Retail & E-commerce'],
      [/auto|electric|manufactur|carpet|hardware/i, 'Manufacturing & Automotive'],
      [/logistic|mobility|ride|cargo|trucking|transport/i, 'Logistics & Mobility'],
      [/health/i, 'Healthcare'],
      [/ecosystem|non-profit|social|media|streaming/i, 'Ecosystem, Media & Social'],
    ],
    'Other',
  );
}

export function region(c: Case): string {
  const r = c.data.region;
  if (/^Nepal/i.test(r)) return 'Nepal';
  if (/^India/i.test(r)) return 'India';
  if (/South Asia/i.test(r)) return 'South Asia';
  if (/Europe|Poland/i.test(r)) return 'Europe';
  if (/Japan|China/i.test(r)) return 'East Asia';
  if (/USA/i.test(r) && !/Global/i.test(r)) return 'USA';
  return 'Global';
}

/** Explicit business-model groups where keyword rules would mislead. */
const MODEL_OVERRIDES: Record<string, string> = {
  'coca-cola-bcg-portfolio': 'Products & Manufacturing',
  'maruti-suzuki-supply-chain': 'Products & Manufacturing',
  'toyota-aisin-fire-jit': 'Products & Manufacturing',
  'dell-supply-chain-build-to-order': 'Products & Manufacturing',
  'nepal-transport-strike-chitwan-dairy': 'Products & Manufacturing',
  'nyef-startup-chair-dilemma': 'Community & Social',
  'kapurikant-karki-social-enterprise': 'Products & Manufacturing',
  'nepal-startup-ecosystem-vs-global': 'Economy & Ecosystems',
  'india-tech-startup-ecosystem': 'Economy & Ecosystems',
  'google-20-percent-time': 'Platform & Marketplace',
};

export function modelType(c: Case): string {
  if (MODEL_OVERRIDES[c.id]) return MODEL_OVERRIDES[c.id];
  return rules(
    c.data.businessModel,
    [
      [/platform|marketplace|network|ride-sharing/i, 'Platform & Marketplace'],
      [/subscription|saas|software|streaming/i, 'Subscription & Software'],
      [/franchise|chain|retail|restaurant|coffeehouse|discount|caf/i, 'Retail, Restaurants & Chains'],
      [/hotel|lodge|homestay|hospitality|tourism|trekking|guest house/i, 'Hospitality & Tourism'],
      [/manufactur|\bcars?\b|brand|bottl|beverage|cultivation|processing|distill|carpet|\bEVs?\b/i, 'Products & Manufacturing'],
      [/non-profit|membership|community|social|ngo/i, 'Community & Social'],
      [/export|growth|economy|services exports/i, 'Economy & Ecosystems'],
    ],
    'Services',
  );
}

/** Program filter groups: BBA, MBA, and General (cases written for BHM or cross-programme use). */
export function programGroups(c: Case): string[] {
  const p = c.data.programs;
  const g: string[] = [];
  if (p.includes('BBA')) g.push('BBA');
  if (p.includes('MBA')) g.push('MBA');
  if (p.includes('BHM') || (p.includes('BBA') && p.includes('MBA'))) g.push('General');
  return g;
}

export const isBhmLink = (url?: string) => !!url && url.startsWith('https://bhm.premgaire.com.np');
