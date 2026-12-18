// Reads the anonymised Stage 1 analytics directly from _analytics/ at build time.
import impact from '../../_analytics/teaching_impact_stats.json';
import startups from '../../_analytics/startup_ideas_report.json';
import personaMd from '../../_analytics/teaching_persona.md?raw';
import trendsMd from '../../_analytics/startup_trends.md?raw';

export { impact, startups };

const stripMd = (s: string) =>
  s
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\*(.+?)\*/g, '$1')
    .replace(/`(.+?)`/g, '$1')
    .replace(/\[(.+?)\]\(.+?\)/g, '$1')
    .trim();

/** "### 3.x Title" blocks under "## 3. Signature methods" in teaching_persona.md */
export function pedagogyHighlights(): { title: string; points: string[] }[] {
  const section = personaMd.split(/^## 3\. .*$/m)[1]?.split(/^## 4\. /m)[0] ?? '';
  return section
    .split(/^### /m)
    .slice(1)
    .map((block) => {
      const [head, ...rest] = block.split('\n');
      const lines = rest.map((l) => l.trim()).filter(Boolean);
      const bullets = lines.filter((l) => l.startsWith('- ')).map((l) => l.slice(2));
      const points = (bullets.length ? bullets : lines).map(stripMd).slice(0, 3);
      return { title: stripMd(head.replace(/^\d+\.\d+\s*/, '')), points };
    });
}

/** "### 1. Title" + first paragraph under "## Top 3 trends" in startup_trends.md */
export function topTrends(): { title: string; text: string }[] {
  const section = trendsMd.split(/^## Top 3 trends.*$/m)[1]?.split(/^## /m)[0] ?? '';
  return section
    .split(/^### /m)
    .slice(1)
    .map((block) => {
      const [head, ...rest] = block.split('\n');
      return { title: stripMd(head.replace(/^\d+\.\s*/, '')), text: stripMd(rest.join(' ').trim()) };
    });
}

export const pct = (x: number) => `${Math.round(x * 100)}%`;
