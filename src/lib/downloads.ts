import fs from 'node:fs';
import path from 'node:path';

/**
 * Build-time scan of public/downloads/<slug>/.
 *
 * Naming convention (unit number is two digits, matching the order on the page):
 *   unit-01-notes.pdf | .md       → Notes
 *   unit-01-slides.pptx | .pdf    → Slides
 *   unit-01-past-papers.pdf       → Past papers
 *   unit-01-examples.pdf          → Example work
 * Any other file in the folder (e.g. syllabus.pdf, past-papers-2025.pdf) is listed
 * under "Course files". Files starting with "." or "_" are ignored.
 */
export const RESOURCE_KINDS = [
  { key: 'notes', label: 'Notes' },
  { key: 'slides', label: 'Slides' },
  { key: 'past-papers', label: 'Past papers' },
  { key: 'examples', label: 'Example work' },
] as const;
export type ResourceKey = (typeof RESOURCE_KINDS)[number]['key'];

export interface DownloadFile {
  name: string;
  href: string;
  ext: string;
  size: string;
  label: string;
}

const UNIT_RE = /^unit-(\d{2})-(notes|slides|past-papers|examples)\.([a-z0-9]+)$/i;

function fmtSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function humanise(name: string) {
  const base = name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
  return base.charAt(0).toUpperCase() + base.slice(1);
}

export function getDownloads(slug: string) {
  const dir = path.join(process.cwd(), 'public', 'downloads', slug);
  const units = new Map<number, Partial<Record<ResourceKey, DownloadFile[]>>>();
  const course: DownloadFile[] = [];
  let names: string[] = [];
  try {
    names = fs.readdirSync(dir).filter((n) => !n.startsWith('.') && !n.startsWith('_')).sort();
  } catch {
    return { units, course, folder: `/downloads/${slug}/` };
  }
  for (const name of names) {
    const full = path.join(dir, name);
    if (!fs.statSync(full).isFile()) continue;
    const ext = path.extname(name).slice(1).toUpperCase();
    const file: DownloadFile = {
      name,
      href: `/downloads/${slug}/${encodeURIComponent(name)}`,
      ext,
      size: fmtSize(fs.statSync(full).size),
      label: humanise(name),
    };
    const m = name.match(UNIT_RE);
    if (m) {
      const n = Number(m[1]);
      const kind = m[2].toLowerCase() as ResourceKey;
      const slot = units.get(n) ?? {};
      (slot[kind] ??= []).push(file);
      units.set(n, slot);
    } else {
      course.push(file);
    }
  }
  return { units, course, folder: `/downloads/${slug}/` };
}
