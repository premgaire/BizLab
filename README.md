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

Student files go in `public/downloads/<course-slug>/<kind>/` and appear on the course page at the next build. Only files that exist are linked; missing slides or notes show a "Coming soon" badge.

| Path | Shows as |
|---|---|
| `slides/unit-01-foundations.pdf` | Unit 1 → Slides (a second file in the same unit shows under its own name) |
| `notes/unit-01-chapter-notes.pdf` | Unit 1 → Chapter notes |
| `templates/unit-02-value-proposition-canvas.docx` | Unit 2 button, plus the course Templates list |
| `past-papers/mid-term-2026-fall-set-b.pdf` | Course Past papers list |
| `examples/unit-03-sample-lean-canvas.pdf` | Unit 3 → Example work |

A file in a kind folder without the `unit-NN-` prefix is listed at course level. An optional `_labels.json` in the course folder sets display names (key: `kind/filename`). Slides named `*reference*` or `*supplement*` list after the main deck. Course slugs: `mba-mgt548`, `bba-mgt115`, `business-environment-nepal`, `strategic-management`, `business-and-society`, `society-and-politics`, `operations-management`.

Publish PDFs for slides and papers: PDF export drops speaker notes. Never upload marked scripts, lecturer answer keys, student work, publishers' decks or colleagues' slides. The review shortlist is in `_analytics/downloads_candidates.md`, and the MGT 115 audit is in `_analytics/bba_mgt115_audit.md`.

## Online textbooks

Entrepreneurship & Innovation has a multi-page textbook for each programme:

- MBA (MGT 548 + 549): `/academics/courses/entrepreneurship-innovation-mba/`
- BBA (MGT 115): `/academics/courses/entrepreneurship-innovation-bba/`

Sources are whole chapters in `_analytics/mba_textbook/` and `_analytics/bba_textbook/`. The BBA chapters were converted from the MGT 115 manuscript, leaving out the model question paper, the teacher's answer key and the blank templates. `python3 scripts/split_textbooks.py` splits them into pages of about 300 to 1,000 words in `src/content/textbooks/<course>/` (add `--plan` to preview). Page titles and URL slugs are set in `scripts/textbook_pages.json`. Rerun the script after editing a chapter.

Every page uses `src/layouts/TextbookLayout.astro`, which has three columns:

- left: the course outline
- centre: the reading pane, with Prev/Next links at the bottom
- right: the unit's downloads, tools and published cases

To give another course a textbook, add pages under `src/content/textbooks/<route-slug>/` and set `textbook: true` on the course in `src/lib/courses.ts`.

Old `/academics/mba/` and `/academics/bba/` URLs return a 301 redirect through `public/_redirects`, with a fallback in `worker/index.ts`.

## Toolkit

- `/toolkit/`: runway, unit economics, break-even and dilution calculators.
- `/toolkit/canvas/`: printable canvas builder (A4 landscape). Canvases are defined in `src/lib/canvases.ts`; add one there and it appears automatically. Link to one with `/toolkit/canvas/#<id>`.
- `/toolkit/entrepreneurial-self-assessment/`: the 18-trait self-assessment from MGT 115 Workshop 1.1, for any programme.
- Course units and textbook pages link tools through `tools:` (ids are in `src/lib/tools.ts`).
- All tools save to `localStorage` only; nothing is sent to a server.

## Cloudflare (Workers with static assets)

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy` (uses `wrangler.jsonc`: `worker/index.ts` + `dist/` assets)
- AI Study Assistant: add the `GEMINI_API_KEY` secret. See `CHATBOT_SETUP.md`.
- Icons: edit `public/favicon.svg`, then `node scripts/make-icons.mjs` regenerates the PNG icons.

## Newsletter signup (footer)

The footer form ("Get 1 new Nepali business case & strategy tool every week") is set in `src/lib/site.ts` → `SITE.newsletter`:

- `formAction`: the address the form posts to. **Leave it blank until a service is chosen.** While it is blank, the Subscribe button opens the visitor's own email app with a ready-made request, and nothing is sent anywhere.
- `emailField`: the name the service expects for the email field (`email` by default).

Three services have a free plan that works with this form. Check each provider's pricing page for current limits before choosing.

**Option 1: Formspree** (simplest; collects addresses, you send the emails yourself)
1. Create a free account at formspree.io and click **New form**.
2. Copy the form endpoint, which looks like `https://formspree.io/f/abcdwxyz`.
3. Set `formAction: 'https://formspree.io/f/abcdwxyz'` and keep `emailField: 'email'`.
4. In the Formspree dashboard, add `biz.premgaire.com.np` under the form's allowed domains, then send a test signup from the live site.

**Option 2: Beehiiv** (newsletter platform; writes and sends the weekly email too)
1. Create a free publication at beehiiv.com.
2. Go to **Audience → Subscribe forms** and create a form.
3. Beehiiv gives an embed snippet rather than a plain form address. Either replace the footer `<form>` in `src/components/Footer.astro` with that snippet, or link the Subscribe button to the publication's hosted subscribe page. If you try `formAction` instead, test a real signup first, because a plain POST may not be accepted.

**Option 3: Mailchimp** (email marketing; sends the emails, free plan has a contact limit)
1. Create a free account at mailchimp.com and an Audience.
2. Go to **Audience → Signup forms → Embedded forms** and copy the `action` URL from the generated code. It looks like `https://<account>.us1.list-manage.com/subscribe/post?u=…&id=…`.
3. Set `formAction` to that URL and `emailField: 'EMAIL'` (Mailchimp expects capitals).
4. Send a test signup and confirm it in the Audience.

After setting `formAction`, run `npm run build` and deploy. The footer note changes to "One email a week. Unsubscribe any time." and the form posts directly to the service. Update the newsletter paragraph in `src/pages/privacy-policy.astro` to name the service you chose.

## Ads and analytics

- AdSense: `SITE.adsenseClient` in `src/lib/site.ts`. The script loads in production builds only. `public/ads.txt` holds the seller line.
- GA4 (property 565811237): paste the web stream's **Measurement ID** (`G-…`, from GA4 → Admin → Data streams → Web) into `SITE.analytics.ga4MeasurementId`. The tag and the privacy-policy paragraph appear on the next build.
- Cloudflare Web Analytics (optional): paste the beacon token into `SITE.analytics.cloudflareBeaconToken`.
