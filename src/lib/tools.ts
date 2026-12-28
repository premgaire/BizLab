/** Interactive BizLab tools and canvases, keyed by the ids used in course and textbook frontmatter. */
export interface ToolLink { label: string; href: string; icon: string }

export const TOOLS: Record<string, ToolLink> = {
  simlab: { label: 'SimLab venture simulation', href: '/toolkit/simlab/', icon: '🎮' },
  'sme-meter': { label: 'SME-Meter health check', href: '/toolkit/sme-meter/', icon: '🩺' },
  'sme-reset': { label: 'Profit & Respect Reset (7 days)', href: '/toolkit/sme-reset/', icon: '🏪' },
  ideabank: { label: 'IdeaBank opportunity directory', href: '/toolkit/ideabank/', icon: '💡' },
  comeback: { label: 'Comeback Lab 14-day plan', href: '/comeback/', icon: '✍️' },
  casedeck: { label: 'CaseDeck flashcards and drills', href: '/toolkit/casedeck/', icon: '🃏' },
  pitchready: { label: 'PitchReady investor feedback', href: '/toolkit/pitchready/', icon: '🎤' },
  runway: { label: 'Burn rate & runway', href: '/toolkit/#runway', icon: '🧮' },
  'unit-economics': { label: 'Unit economics (CAC vs LTV)', href: '/toolkit/#unit-economics', icon: '🧮' },
  'break-even': { label: 'Break-even calculator', href: '/toolkit/#break-even', icon: '🧮' },
  dilution: { label: 'Equity dilution simulator', href: '/toolkit/#dilution', icon: '🧮' },
  'value-proposition': { label: 'Value Proposition Canvas', href: '/toolkit/canvas/#value-proposition-canvas', icon: '🧩' },
  'self-assessment': { label: 'Entrepreneurial self-assessment', href: '/toolkit/entrepreneurial-self-assessment/', icon: '📝' },
  'business-model-canvas': { label: 'Business Model Canvas', href: '/toolkit/canvas/#business-model-canvas', icon: '🧩' },
  'lean-canvas': { label: 'Lean Canvas', href: '/toolkit/canvas/#lean-canvas', icon: '🧩' },
  'value-proposition-canvas': { label: 'Value Proposition Canvas', href: '/toolkit/canvas/#value-proposition-canvas', icon: '🧩' },
  'empathy-map': { label: 'Empathy Map', href: '/toolkit/canvas/#empathy-map', icon: '🧩' },
  'customer-persona': { label: 'Customer Persona', href: '/toolkit/canvas/#customer-persona', icon: '🧩' },
  'brand-canvas': { label: 'Brand Canvas', href: '/toolkit/canvas/#brand-canvas', icon: '🧩' },
  'social-impact-canvas': { label: 'Social Impact Canvas', href: '/toolkit/canvas/#social-impact-canvas', icon: '🧩' },
  'experiment-card': { label: 'Experiment Card', href: '/toolkit/canvas/#experiment-card', icon: '🧩' },
};

export const TOOL_IDS = Object.keys(TOOLS) as [string, ...string[]];
