#!/usr/bin/env python3
"""Split BizLab textbook manuscripts into short web pages (about 300 to 1,000 words each).

Sources (clean Markdown chapters, one file per unit, with YAML frontmatter):
    _analytics/mba_textbook/unit-NN-*.md   -> MGT 548 (MBA)
    _analytics/bba_textbook/unit-NN-*.md   -> MGT 115 (BBA)
Output (tracked, read by the `textbookPages` content collection):
    src/content/textbooks/<course-slug>/<NNN>-<page-slug>.md

Pages break at section (##) boundaries first, then at sub-section (###) boundaries when a
section is longer than MAX words. Short neighbouring sections are merged. Page titles and URL
slugs come from scripts/textbook_pages.json (edit that file to rename a page; run with --plan to
see the automatic proposal). Usage:
    python3 scripts/split_textbooks.py            # write pages
    python3 scripts/split_textbooks.py --plan     # print the page plan only
"""
import json, re, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
MIN, MAX = 300, 1000
COURSES = {
    'entrepreneurship-innovation-mba': ROOT / '_analytics/mba_textbook',
    'entrepreneurship-innovation-bba': ROOT / '_analytics/bba_textbook',
}
OUT = ROOT / 'src/content/textbooks'
NAMES = ROOT / 'scripts/textbook_pages.json'

# Tool keys (see TOOLS in src/lib/textbook.ts) detected from page text.
TOOL_RULES = [
    ('self-assessment', r'self-assessment|entrepreneurial traits|traits and characteristics|qualities that matter'),
    ('lean-canvas', r'lean canvas'),
    ('business-model-canvas', r'business model canvas|\bBMC\b'),
    ('value-proposition-canvas', r'value proposition canvas|value proposition'),
    ('customer-persona', r'\bpersonas?\b'),
    ('empathy-map', r'empathy map|empathi[sz]e'),
    ('experiment-card', r'experiment card|\bMVP\b|minimum viable product|build[–-]measure[–-]learn'),
    ('brand-canvas', r'brand canvas|brand identity|brand positioning|branding'),
    ('social-impact-canvas', r'triple bottom line|social enterprise|social entrepreneurship|social impact'),
    ('runway', r'burn rate|runway'),
    ('unit-economics', r'\bCAC\b|\bLTV\b|lifetime value|unit economics'),
    ('break-even', r'break[- ]even'),
    ('dilution', r'dilution|\bvaluation|term sheet|cap table|pre-money|post-money'),
]
# Published BizLab cases mentioned in the text (slug: pattern). Only slugs present in
# src/content/cases with published: true are kept.
CASE_RULES = {
    'esewa-f1soft-biswas-dhakal': r'eSewa|F1Soft|Fonepay',
    'tootle-ride-sharing': r'Tootle',
    'upaya-city-cargo': r'Upaya',
    'titan-company-innovation': r'\bTitan\b|Tanishq',
    'google-20-percent-time': r'20% time|20 percent time',
    'netflix-qwikster-strategic-control': r'Qwikster',
    'tiger-tops-first-mover-chitwan': r'Tiger Tops',
    'jimbu-thakali-goes-global': r'Jimbu Thakali',
    'sirubari-model-tourism-village': r'Sirubari',
    'kaffeine-cafe-kathmandu': r'Kaffeine',
    'drivers420-transporters-india': r'Drivers420',
    'joshee-herbs-pitch-deck': r'Joshee',
    'hamro-bhandari-restaurant-naudanda': r'Hamro Bhandari',
    'kathmandu-guest-house-thamel': r'Kathmandu Guest House',
    'daraz-nepal-strategic-intent': r'\bDaraz\b',
    'dell-supply-chain-build-to-order': r'\bDell\b',
    'kapurikant-karki-social-enterprise': r'Kapurikant',
    'three-sisters-adventure-trekking': r'Three Sisters',
    'nyef-startup-chair-dilemma': r'\bNYEF\b',
    'our-account-sme-accounting-software': r'Our Account',
    'india-tech-startup-ecosystem': r'Inc42|India\'s (tech )?startup ecosystem',
    'nepal-transport-strike-chitwan-dairy': r'transport strike',
    'nepal-startup-ecosystem-vs-global': r'StartupBlink',
}


def published_cases():
    ok = set()
    for f in (ROOT / 'src/content/cases').glob('*.md'):
        t = f.read_text()
        m = re.search(r'^published:\s*(\w+)', t, re.M)
        if m and m.group(1) == 'true':
            ok.add(f.stem)
    return ok


def parse(path):
    t = path.read_text()
    m = re.match(r'---\n(.*?)\n---\n', t, re.S)
    fm, body = m.group(1), t[m.end():]
    meta = {}
    for line in fm.splitlines():
        k, _, v = line.partition(':')
        v = v.strip()
        if v.startswith('[') or not k.strip() or line.startswith(' '):
            continue
        meta[k.strip()] = v.strip('"\'')
    meta['unit'] = int(meta['unit'])
    return meta, body.strip()


def words(text):
    t = re.sub(r'```.*?```', lambda m: ' '.join(['w'] * (len(m.group(0).split()) // 2)), text, flags=re.S)
    t = re.sub(r'\[([^\]]*)\]\([^)]*\)', r'\1', t)
    t = re.sub(r'[#*|>`_-]+', ' ', t)
    return len(t.split())


def split_on(body, level):
    """Split text at headings of exactly `level` (#-count). Returns [(heading or None, text)]."""
    out, cur_h, cur = [], None, []
    in_code = False
    for line in body.split('\n'):
        if line.startswith('```'):
            in_code = not in_code
        if not in_code and re.match('#' * level + r' (?!#)', line):
            if cur_h is not None or any(x.strip() for x in cur):
                out.append((cur_h, '\n'.join(cur).strip()))
            cur_h, cur = line[level + 1:].strip(), [line]
        else:
            cur.append(line)
    out.append((cur_h, '\n'.join(cur).strip()))
    return [(h, t) for h, t in out if t]


def atoms_for(body):
    """Atoms: whole ## sections when short enough, else their ### sub-sections."""
    atoms = []
    for h2, sec in split_on(body, 2):
        if words(sec) <= MAX:
            atoms.append(dict(h2=h2, heads=[h2], text=sec, new_h2=True))
            continue
        subs = split_on(sec, 3)
        if len(subs) > 1 and subs[0][0] is None:  # attach the section intro to the first sub-section
            subs = [(subs[1][0], subs[0][1] + '\n\n' + subs[1][1])] + subs[2:]
        for i, (h3, t) in enumerate(subs):
            if words(t) > MAX * 1.35:
                # Very long sub-section: cut at paragraph breaks near MAX words.
                paras, chunk = t.split('\n\n'), []
                for p in paras:
                    if chunk and words('\n\n'.join(chunk + [p])) > MAX and words('\n\n'.join(chunk)) >= MIN:
                        atoms.append(dict(h2=h2, heads=[h3 or h2], text='\n\n'.join(chunk), new_h2=(i == 0 and not atoms_has(atoms, h2))))
                        chunk = []
                    chunk.append(p)
                atoms.append(dict(h2=h2, heads=[(h3 or h2) + ' (continued)'], text='\n\n'.join(chunk), new_h2=False))
            else:
                atoms.append(dict(h2=h2, heads=[h3 or h2], text=t, new_h2=(i == 0)))
    return atoms


def atoms_has(atoms, h2):
    return any(a['h2'] == h2 for a in atoms)


# Sections that always start a new page (chapter end matter and case studies).
FORCE_BREAK = re.compile(r'^(Executive summary|Chapter Summary|Nepalese Corporate Insight|Review Questions|References|Practicum|Lean Canvas Workshop|Appendix)', re.I)


def pack(atoms):
    pages, cur = [], []
    total = lambda xs: sum(words(a['text']) for a in xs)
    for a in atoms:
        if cur:
            w, aw = total(cur), words(a['text'])
            forced = a['new_h2'] and FORCE_BREAK.match(a['h2'] or '') and not FORCE_BREAK.match(cur[0]['h2'] or '') 
            if forced and w >= MIN * 0.5:
                pages.append(cur); cur = []
            elif w + aw > MAX and w >= MIN * 0.8:
                pages.append(cur); cur = []
            elif a['new_h2'] and w >= MIN and w + aw > MAX * 0.75:
                pages.append(cur); cur = []
        cur.append(a)
    if cur:
        if pages and total(cur) < MIN and total(pages[-1]) + total(cur) <= MAX * 1.15:
            pages[-1].extend(cur)
        else:
            pages.append(cur)
    # An over-long page that starts with a short atom: give that atom to the previous page.
    for i in range(1, len(pages)):
        if total(pages[i]) > MAX and len(pages[i]) > 1 and words(pages[i][0]['text']) < MIN \
                and total(pages[i - 1]) + words(pages[i][0]['text']) <= MAX:
            pages[i - 1].append(pages[i].pop(0))
    return pages


def slugify(s):
    s = re.sub(r'^\d+(\.\d+)*\s*', '', s.lower())
    s = re.sub(r'[^a-z0-9]+', '-', s).strip('-')
    stop = {'the', 'a', 'an', 'and', 'of', 'for', 'to', 'in', 'on', 'its', 'from', 'with', 'versus', 'vs'}
    parts = [p for p in s.split('-') if p not in stop]
    return '-'.join(parts[:4]) or 'page'


def auto_title(page):
    heads = []
    for a in page:
        for h in a['heads']:
            h = re.sub(r'^\d+(\.\d+)*\s*', '', h or '').strip()
            if h and h not in heads:
                heads.append(h)
    return heads[0] if len(heads) == 1 else (' · '.join(heads[:3]) + (' …' if len(heads) > 3 else ''))


def detect(text, rules):
    hits = [(len(re.findall(pat, text, re.I)), k) for k, pat in rules]
    return [k for n, k in sorted(hits, key=lambda x: -x[0]) if n > 0]


def yaml_str(s):
    return '"' + s.replace('\\', '\\\\').replace('"', '\\"') + '"'


def main():
    plan_only = '--plan' in sys.argv
    names = json.loads(NAMES.read_text()) if NAMES.exists() else {}
    pub = published_cases()
    report = {}
    for course, src in COURSES.items():
        pages_out, order = [], 0
        for f in sorted(src.glob('unit-*.md')):
            meta, body = parse(f)
            for i, page in enumerate(pack(atoms_for(body))):
                order += 1
                key = f'{meta["unit"]}-{i + 1}'
                text = '\n\n'.join(a['text'] for a in page)
                auto = auto_title(page)
                nm = names.get(course, {}).get(key, {})
                title, slug = nm.get('title', auto), nm.get('slug', slugify(auto))
                linked = re.findall(r'\]\(/cases/([a-z0-9-]+)/\)', text)
                cases = []
                for s in linked + [s for s, pat in CASE_RULES.items() if re.search(pat, text)]:
                    if s in pub and s not in cases:
                        cases.append(s)
                linked_tools = re.findall(r'/toolkit/canvas/#([a-z-]+)', text) + re.findall(r'/toolkit/#([a-z-]+)', text)
                if '/toolkit/entrepreneurial-self-assessment/' in text:
                    linked_tools.insert(0, 'self-assessment')
                tools = []
                for t in linked_tools + detect(text, TOOL_RULES):
                    if t not in tools:
                        tools.append(t)
                if meta['unit'] == 0 or meta['unit'] >= 6:  # front and back matter: no topic tools or cases
                    tools, cases = [], []
                pages_out.append(dict(key=key, order=order, unit=meta['unit'], unitTitle=meta['title'],
                                      syllabus=meta.get('syllabusTitle', ''), hours=int(meta.get('hours', 0) or 0),
                                      title=title, slug=slug, auto=auto, words=words(text), text=text,
                                      tools=tools[:4], cases=cases[:4]))
        slugs = [p['slug'] for p in pages_out]
        dupes = {s for s in slugs if slugs.count(s) > 1}
        if dupes:
            print(f'!! duplicate slugs in {course}: {sorted(dupes)}')
        report[course] = pages_out
        if plan_only:
            for p in pages_out:
                flag = '' if MIN <= p['words'] <= MAX else ('  <MIN' if p['words'] < MIN else '  >MAX')
                print(f"{course[-3:]} {p['key']:>5} {p['words']:>5}{flag}  {p['slug']:<42} | {p['title']}")
            continue
        dest = OUT / course
        dest.mkdir(parents=True, exist_ok=True)
        for old in dest.glob('*.md'):
            old.unlink()
        for p in pages_out:
            fm = ['---', f'title: {yaml_str(p["title"])}', f'slug: {p["slug"]}', f'course: {course}',
                  f'unit: {p["unit"]}', f'unitTitle: {yaml_str(p["unitTitle"])}', f'syllabusTitle: {yaml_str(p["syllabus"])}',
                  f'order: {p["order"]}', f'words: {p["words"]}',
                  f'tools: [{", ".join(p["tools"])}]', f'cases: [{", ".join(p["cases"])}]', '---', '']
            (dest / f'{p["order"]:03d}-{p["slug"]}.md').write_text('\n'.join(fm) + p['text'].strip() + '\n')
    if not plan_only:
        for c, ps in report.items():
            ws = [p['words'] for p in ps]
            print(f'{c}: {len(ps)} pages, {min(ws)}–{max(ws)} words, {sum(ws)} total')


if __name__ == '__main__':
    main()
