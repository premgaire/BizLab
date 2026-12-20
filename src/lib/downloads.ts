import fs from 'node:fs';
import path from 'node:path';

/**
 * Build-time scan of public/downloads/<slug>/. Only files that exist are linked,
 * so the site can never render a dead download link.
 *
 * Preferred layout (one folder per kind):
 *   slides/unit-01-foundations.pdf        → Unit 1 · Slides (a file named "reference" or "supplement" lists after the main deck)
 *   notes/unit-01-chapter-notes.pdf       → Unit 1 · Notes
 *   templates/unit-02-value-proposition-canvas.docx → Unit 2 · Templates (and the course template list)
 *   past-papers/mid-term-2026-fall-set-a.pdf        → Course past papers
 *   examples/unit-03-sample-lean-canvas.pdf         → Unit 3 · Example work
 * A file in a kind folder without a "unit-NN-" prefix is a course-level file of that kind.
 *
 * Legacy flat names still work: unit-01-notes.pdf, unit-01-slides.pptx,
 * unit-01-past-papers.pdf, unit-01-examples.pdf. Any other top-level file is a course file.
 * Files starting with "." or "_" are ignored. An optional _labels.json in the course folder
 * maps a path (e.g. "past-papers/mid-term-2026-fall-set-a.pdf") to a display label.
 */
export const RESOURCE_KINDS = [
  { key: 'slides', label: 'Slides' },
  { key: 'notes', label: 'Notes' },
  { key: 'templates', label: 'Templates' },
  { key: 'past-papers', label: 'Past papers' },
  { key: 'examples', label: 'Example work' },
] as const;
export type ResourceKey = (typeof RESOURCE_KINDS)[number]['key'];
const KIND_KEYS = new Set<string>(RESOURCE_KINDS.map((k) => k.key));

export interface DownloadFile {
  name: string;
  href: string;
  ext: string;
  size: string;
  bytes: number;
  label: string;
  kind: ResourceKey | 'other';
  unit: number | null;
}
export type KindMap = Partial<Record<ResourceKey, DownloadFile[]>>;
export interface CourseDownloads {
  folder: string;
  units: Map<number, KindMap>;
  /** Course-level files by kind (files without a unit prefix). */
  course: KindMap;
  /** Top-level files that are not in a kind folder. */
  other: DownloadFile[];
  all: DownloadFile[];
}

const LEGACY_RE = /^unit-(\d{2})-(notes|slides|past-papers|examples)\.([a-z0-9]+)$/i;
const UNIT_RE = /^unit-(\d{2})(?:-(.+))?\.([a-z0-9]+)$/i;

export function fmtSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function humanise(base: string) {
  const s = base
    .replace(/\.[^.]+$/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\band\b/g, '&')
    .trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const visible = (n: string) => !n.startsWith('.') && !n.startsWith('_');

export function getDownloads(slug: string): CourseDownloads {
  const folder = `/downloads/${slug}/`;
  const root = path.join(process.cwd(), 'public', 'downloads', slug);
  const out: CourseDownloads = { folder, units: new Map(), course: {}, other: [], all: [] };
  if (!fs.existsSync(root)) return out;
  let labels: Record<string, string> = {};
  try {
    labels = JSON.parse(fs.readFileSync(path.join(root, '_labels.json'), 'utf8'));
  } catch {
    labels = {};
  }

  const add = (f: DownloadFile) => {
    out.all.push(f);
    if (f.kind === 'other') return void out.other.push(f);
    const target = f.unit ? (out.units.get(f.unit) ?? {}) : out.course;
    (target[f.kind] ??= []).push(f);
    if (f.unit) out.units.set(f.unit, target);
  };
  const make = (rel: string, full: string, kind: DownloadFile['kind'], unit: number | null, labelBase: string): DownloadFile => {
    const bytes = fs.statSync(full).size;
    return {
      name: path.basename(rel),
      href: `${folder}${rel.split('/').map(encodeURIComponent).join('/')}`,
      ext: path.extname(rel).slice(1).toUpperCase(),
      size: fmtSize(bytes),
      bytes,
      label: labels[rel] ?? humanise(labelBase),
      kind,
      unit,
    };
  };

  for (const name of fs.readdirSync(root).filter(visible).sort()) {
    const full = path.join(root, name);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      if (!KIND_KEYS.has(name)) continue;
      const kind = name as ResourceKey;
      for (const fname of fs.readdirSync(full).filter(visible).sort()) {
        const ffull = path.join(full, fname);
        if (!fs.statSync(ffull).isFile()) continue;
        const m = fname.match(UNIT_RE);
        const unit = m ? Number(m[1]) : null;
        const labelBase = m ? (m[2] ?? RESOURCE_KINDS.find((k) => k.key === kind)!.label) : fname;
        add(make(`${name}/${fname}`, ffull, kind, unit, labelBase));
      }
    } else if (stat.isFile()) {
      const m = name.match(LEGACY_RE);
      if (m) add(make(name, full, m[2].toLowerCase() as ResourceKey, Number(m[1]), m[2]));
      else add(make(name, full, 'other', null, name));
    }
  }
  // Main deck first within a unit: supplementary files ("reference", "supplement", "extra") go last.
  const supp = (f: DownloadFile) => (/reference|supplement|extra/i.test(f.name) ? 1 : 0);
  for (const m of [out.course, ...out.units.values()])
    for (const k of Object.keys(m) as ResourceKey[]) m[k]!.sort((a, b) => supp(a) - supp(b) || a.name.localeCompare(b.name));
  return out;
}
