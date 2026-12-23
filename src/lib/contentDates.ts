/** "Last updated" dates for cases and textbook pages, from src/data/content-dates.json (npm run content-dates). */
import dates from '../data/content-dates.json';

const DATES = dates as Record<string, string>;

/** ISO date (YYYY-MM-DD) for a content entry's filePath, e.g. "src/content/cases/tootle.md". */
export function updatedOf(filePath: string | undefined): string | undefined {
  if (!filePath) return undefined;
  return DATES[filePath.replace(/^.*?src\/content\//, '')];
}

export const longDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
