# `functions/`: Cloudflare Pages Functions (placeholder)

This folder is reserved for a future **AI Study Chatbot** served by
[Cloudflare Pages Functions](https://developers.cloudflare.com/pages/functions/).
Nothing here is deployed yet. The site is fully static.

## Planned shape

```
functions/
  api/
    chat.ts        # POST /api/chat: answers questions about BizLab cases and course concepts
```

- **Grounding:** answer only from BizLab content (published cases, academics pages, toolkit help), retrieved at request time. Never from `_raw_data/`, which stays local and git-ignored.
- **Secrets:** keep the model API key in Cloudflare Pages environment variables (Settings → Environment variables), never in the repo.
- **Guardrails:** rate-limit per IP, cap the input length, and log no personal data. Add a short notice to the privacy policy before launch.
- **Academic integrity:** frame it as a study coach that asks questions and explains frameworks, consistent with the course's original-work policy.

When work starts, add `functions/api/chat.ts` and a front-end widget component in `src/components/`.
