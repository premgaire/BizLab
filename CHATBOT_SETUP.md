# BizLab AI Study Assistant: setup

The floating **BizLab AI Study Assistant** (bottom-right on every page) answers student questions using BizLab's published cases and course outlines as context, through the Google Gemini API.

| Piece | File |
|---|---|
| Chat widget | `src/components/ChatWidget.astro` (loaded in `src/layouts/Base.astro`) |
| API route `POST /api/chat` | `worker/index.ts` |
| Retrieval context, rebuilt at every deploy | `src/pages/chat-context.json.ts` → `/chat-context.json` |
| Worker config | `wrangler.jsonc` (`main` + `assets.binding`) |

Without a key the site still works. The assistant replies that AI answers are not switched on yet and links the most relevant BizLab pages.

## 1. Get a Gemini API key

1. Open [Google AI Studio → API keys](https://aistudio.google.com/apikey) and sign in.
2. Click **Create API key** and copy it.

> On Google's **free tier**, prompts and answers may be used by Google to improve its products. On the paid tier they are not. Choose the tier you are comfortable with for student questions.

## 2. Add the key in Cloudflare

1. Open the **Cloudflare Dashboard** → **Workers & Pages** → **bizlab**.
2. Go to **Settings** → **Variables and Secrets** → **Add**.
3. Set **Type** to **Secret**, **Variable name** to `GEMINI_API_KEY`, and paste the key as the **Value**.
4. Click **Deploy** (or **Save and deploy**).

Optional: add a **Text** variable `GEMINI_MODEL` to try a model first. If it is not set, the Worker tries `gemini-3.5-flash-lite` (lowest thinking level), then `gemini-flash-latest`, moving on when a model is busy, missing or slower than 9 seconds (16 seconds in all). The Gemini 2.5 models were removed from the chain in December 2026 because Google returned 404 for them.

Each question sends Gemini the student's question, up to 2,000 characters of the page they are reading, a compact index of courses, units and cases (about 9,500 characters, built at deploy time), and the last few messages. Answers are capped at 420 tokens.

`wrangler.jsonc` has `"keep_vars": true`, so a `wrangler deploy` does not wipe variables set in the dashboard. Secrets are never touched by deploys.

**From the command line instead:**

```bash
npx wrangler secret put GEMINI_API_KEY
```

## 3. Check it works

- Open `https://biz.premgaire.com.np/api/chat` in a browser. You should see `{"ok":true,"ai":true,"model":"gemini-3.5-flash-lite"}`. If `"ai"` is `false`, the running Worker has no key. Check that:
  - the key is under the Worker's **Settings → Variables and Secrets**, not **Settings → Build → Build variables and secrets** (those exist only while the site is building);
  - the name is exactly `GEMINI_API_KEY`;
  - it was added to the **bizlab** Worker that serves the domain, and you clicked **Deploy** after adding it.
- `"ai": true` only means a key is present. If answers still fail, the Worker's logs show the Gemini status code (400 or 403 usually means a bad or restricted key, 429 a quota limit).
- Then ask the assistant a question on the site, e.g. *"Effectuation vs causation?"*.

## Local testing

`npm run dev` (Astro) serves the pages only, so the widget shows a "not reachable from this preview" note. To run the full Worker locally:

```bash
npm run build
echo 'GEMINI_API_KEY=your-key' > .dev.vars   # optional; .dev.vars is git-ignored
npx wrangler dev
```

## Safeguards built in

- Questions over 600 characters are refused, and only the last 6 messages are sent as history.
- About 12 questions per minute per visitor (best effort, per Worker instance). For a hard limit, add a Cloudflare **Rate limiting rule** on `/api/chat` under **Security → WAF**.
- Requests from other websites are refused (the `Origin` check).
- The Worker never logs questions or the key, only Gemini error status codes.
- The context contains published cases and course outlines only, never `_raw_data/` or unpublished drafts.
- Answers render as escaped text with basic bold and lists, and source links are limited to BizLab's own pages.

## Costs

Every question is one Gemini `generateContent` call, with roughly 2–4k input tokens (question plus context) and up to a few hundred output tokens. Set a budget alert in Google Cloud if you move to the paid tier.
