# Research Pulse: setup, rotation and export

The Research Pulse survey card (`src/components/MicroSurveyCard.astro`) stays hidden until the Worker has a D1 database. Everything else on `/toolkit/sme-reset/` works without it.

- Themes and questions: `src/data/research/themes.json`
- Shared logic: `src/lib/research.ts`
- API: `worker/research.ts` (routed from `worker/index.ts`)
- Schema: `migrations/0001_research_surveys.sql`

## 1. One-time setup

> **Done on 28 December 2026.** The database `bizlab-research` (id `33c3bc69-c231-4964-8911-67dd228c19d3`) exists and is bound as `DB` in `wrangler.jsonc`, and migration 0001 has been applied. The steps below are kept for reference, for example to rebuild on a new account.

Run these from the project folder (you need to be logged in: `npx wrangler login`).

```sh
# 1. Create the database. Copy the database_id it prints.
npx wrangler d1 create bizlab-research
```

Open `wrangler.jsonc`, add a comma after `"keep_vars": true`, uncomment the `"d1_databases"` block and paste the id in place of `PASTE-ID-HERE`.

```sh
# 2. Create the tables in the live database.
npx wrangler d1 migrations apply bizlab-research --remote

# 3. Set the export password (paste a long random value when asked; keep a copy in your password manager).
#    openssl rand -hex 24 makes a good one.
npx wrangler secret put RESEARCH_EXPORT_KEY
```

Commit and push `wrangler.jsonc`. After the deploy, `https://biz.premgaire.com.np/api/research/active` should answer `{"active":true,...}` and the card appears on `/toolkit/`, `/toolkit/sme-reset/` and case pages.

## 2. Rotating themes

Only one theme may be `active`, and today's date (Nepal time) must fall between its `startDate` and `endDate`. Outside those dates the card hides itself.

1. In `themes.json`, set the current theme's `status` to `"completed"`.
2. Set the next theme's `status` to `"active"` and its `startDate` and `endDate`. Fill in its questions (keep `sector` and `region` first).
3. Commit and push. No database change is needed: answers are stored per `theme_id`.

Never change question ids, constructs or option codes of a theme that has started collecting. Add a new theme instead.

## 3. Downloading the data

Wide CSV for SPSS, R or Excel (one row per complete respondent):

```
https://biz.premgaire.com.np/api/research/export?themeId=sme-practices-2027a&key=YOUR_KEY
```

Codebook (variable names, question text, value labels):

```
https://biz.premgaire.com.np/api/research/export?themeId=sme-practices-2027a&key=YOUR_KEY&format=codebook
```

The key in a URL can end up in browser history. On a shared computer, use the header form instead:

```sh
curl -H "Authorization: Bearer YOUR_KEY" -o sme.csv "https://biz.premgaire.com.np/api/research/export?themeId=sme-practices-2027a"
```

Columns: `respondent_id, sector, region, completed_at`, then one column per construct in question order. Likert items are coded 1 (strongly disagree) to 5 (strongly agree); `sector` and `region` use the codes in `themes.json`. Respondents who chose "I don't run or manage a business" are never marked complete and never exported.

## 4. Other endpoints

- `GET /api/research/insights` – public aggregates; hidden until 10 complete records.
- `POST /api/research/template` – anonymous daily print counts per template (table `template_usage`).

To look at progress directly: `npx wrangler d1 execute bizlab-research --remote --command "SELECT theme_id, COUNT(*) FROM survey_completions WHERE is_complete = 1 GROUP BY theme_id"`.
