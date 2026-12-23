/**
 * Comeback Lab plans, loaded at build time from src/data/comeback/.
 * Add a course by adding <id>.json (the 14-day plan) and, optionally, <id>-terms.json (key terms).
 */
import type { Plan, Term } from './core';

const planFiles = import.meta.glob<Plan>('../../data/comeback/*.json', { eager: true, import: 'default' });

const plans: Plan[] = [];
const terms = new Map<string, Term[]>();
for (const [path, data] of Object.entries(planFiles)) {
  const name = path.split('/').pop()!.replace(/\.json$/, '');
  if (name.endsWith('-terms')) terms.set(name.replace(/-terms$/, ''), data as unknown as Term[]);
  else plans.push(data);
}

for (const p of plans) {
  if (!/^[a-z0-9-]+$/.test(p.id)) throw new Error(`Comeback plan id "${p.id}" must be lowercase letters, digits or hyphens.`);
  p.days.forEach((d, i) => {
    if (d.day !== i + 1) throw new Error(`Comeback plan ${p.id}: day ${i + 1} is numbered ${d.day}.`);
  });
}

export const PLANS = plans.sort((a, b) => a.code.localeCompare(b.code));
export const planById = (id: string) => PLANS.find((p) => p.id === id);
export const termsFor = (id: string): Term[] => terms.get(id) ?? [];
