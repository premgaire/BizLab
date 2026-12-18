# BizLab

**Entrepreneurship, Innovation, Strategy & Business Environment**: https://biz.premgaire.com.np
Founder & Editor: Prem Nath Gaire.

Astro + TypeScript + Tailwind CSS static site, deployed on Cloudflare Pages.

## Commands

| Command | What it does |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Local dev server (shows draft cases and draft insights) |
| `npm run build` | Type-check (`astro check`) and build to `dist/` |
| `npm run preview` | Preview the production build |
| `npm run sync-cases` | Copy new cases from `_analytics/company_cases_draft/` into `src/content/cases/` (keeps your flags) |

## Publishing flags

- **Cases** (`src/content/cases/*.md`):
  - `published: false` hides a case from production pages and the sitemap.
  - `pendingCourtesyCheck: true` marks cases whose named people have not yet reviewed them (NYEF, Joshee Herbs, Upaya City Cargo).
- **Insights** (`src/content/insights/`): `draft: true` hides an article or video in production. Copy `videos/template-explainer.md` to start a video.
- **Academics** (`src/content/academics/`): course outlines; `status: skeleton` shows a "draft outline" note.

## Data and privacy

- `_raw_data/` is local only and git-ignored. Never commit it.
- `/impact/` reads the anonymised aggregates in `_analytics/` at build time.

## Cloudflare Pages

- Build command: `npm run build`
- Output directory: `dist`
- `functions/` is a placeholder for a future AI study chatbot (see its README).
