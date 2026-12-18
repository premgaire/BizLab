# BizLab

**Entrepreneurship, Innovation, Strategy & Business Environment**: https://biz.premgaire.com.np
Founder & Editor: Prem Nath Gaire.

Astro + TypeScript + Tailwind CSS static site, deployed on Cloudflare Workers (static assets + one API route).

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

## Course downloads

Student files go in `public/downloads/<course-slug>/` and appear on the course page at the next build:

| File name | Shows as |
|---|---|
| `unit-01-notes.pdf` (or `.md`) | Unit 1 → Notes |
| `unit-01-slides.pptx` (or `.pdf`) | Unit 1 → Slides |
| `unit-01-past-papers.pdf` | Unit 1 → Past papers |
| `unit-01-examples.pdf` | Unit 1 → Example work |
| anything else, e.g. `syllabus.pdf` | Course files (sidebar) |

Course slugs: `mba-mgt-548`, `bba-mgt-115`, `business-environment-nepal`, `strategic-management`, `business-and-society`, `society-and-politics`, `operations-management`. The shortlist of existing files to review before upload is in `_analytics/downloads_candidates.md`. Never upload marked scripts, lecturer answer keys, student work or colleagues' slides without permission.

## Cloudflare (Workers with static assets)

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy` (uses `wrangler.jsonc`: `worker/index.ts` + `dist/` assets)
- AI Study Assistant: add the `GEMINI_API_KEY` secret. See `CHATBOT_SETUP.md`.
- Icons: edit `public/favicon.svg`, then `node scripts/make-icons.mjs` regenerates the PNG icons.

## Ads and analytics

- AdSense: `SITE.adsenseClient` in `src/lib/site.ts`. The script loads in production builds only. `public/ads.txt` holds the seller line.
- GA4 (property 565811237): paste the web stream's **Measurement ID** (`G-…`, from GA4 → Admin → Data streams → Web) into `SITE.analytics.ga4MeasurementId`. The tag and the privacy-policy paragraph appear on the next build.
- Cloudflare Web Analytics (optional): paste the beacon token into `SITE.analytics.cloudflareBeaconToken`.
