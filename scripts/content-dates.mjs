/**
 * Writes src/data/content-dates.json: the last git commit date (YYYY-MM-DD) of every case and
 * textbook page, shown as "Last updated" on those pages.
 * Run it locally before committing content changes:  npm run content-dates
 * It is not run during the deploy build, because a shallow clone would date every file to the last commit.
 * A file with uncommitted changes gets today's date.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const OUT = 'src/data/content-dates.json';
const roots = ['src/content/cases', 'src/content/textbooks'];
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const today = new Date().toISOString().slice(0, 10);
const dirty = new Set(git('status', '--porcelain', '--', ...roots).split('\n').filter(Boolean).map((l) => l.slice(3)));

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : /\.mdx?$/.test(e.name) ? [path.join(dir, e.name)] : []));
const out = {};
for (const file of roots.flatMap(walk).sort()) {
  const date = dirty.has(file) ? today : git('log', '-1', '--format=%cs', '--', file) || today;
  out[file.replace(/^src\/content\//, '')] = date;
}
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
console.log(`content-dates: ${Object.keys(out).length} files → ${OUT}`);
