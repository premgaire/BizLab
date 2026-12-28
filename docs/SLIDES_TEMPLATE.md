# Projector slides: template and authoring guide

Slides live in `src/content/slides/<course>/unit-<n>.json` and appear at `/slides/<course>/unit-<n>/`.
The schema is in `src/content.config.ts` (the `slides` collection), so a wrong field fails the build
with a clear message. Strings may use `**bold**`; nothing else is formatted.

## Asking Claude for a new unit

> Make projector slides for **MGT 115 Unit 2** from the textbook chapter, 10–14 slides, using
> docs/SLIDES_TEMPLATE.md. Include one class activity tied to a published case, and end with the
> Class Action slide.

Optional extras: the case to feature, the tool for the activity, minutes for the activity timer,
topics to skip, or "split into two sessions".

## File skeleton

```json
{
  "title": "Opportunity Recognition & Design Thinking",
  "course": "mgt115",
  "courseId": "bba",
  "unit": 2,
  "description": "One or two sentences for search results and link previews.",
  "hours": 10,
  "links": {
    "textbook": { "label": "Chapter 2 in the textbook", "href": "/academics/courses/entrepreneurship-innovation-bba/opportunity-recognition/" },
    "case":     { "label": "Kaffeine Café case", "href": "/cases/kaffeine-cafe-kathmandu/" },
    "tool":     { "label": "Empathy map", "href": "/toolkit/canvas/#empathy-map" },
    "drill":    { "label": "5-question CaseDeck drill", "href": "/toolkit/casedeck/?deck=entrepreneurship&mode=drill" },
    "comeback": { "label": "14-day Comeback Lab", "href": "/comeback/mgt115/" }
  },
  "qr": "/academics/courses/entrepreneurship-innovation-bba/opportunity-recognition/",
  "slides": [ /* 10–14 slide objects, below */ ]
}
```

- `course` is the URL segment; `courseId` is the entry id in `src/content/academics/` (`bba`, `mba`, `courses/strategic-management`, …).
- `links.textbook` is required. `case` and `tool` become pills in the classroom bar; `drill`, `comeback` and `case` become buttons on the closing slide.
- `qr` is what the closing QR code opens (defaults to `links.textbook.href`). The title slide always gets a follow-along QR for the slides themselves.
- Every href must be a path on this site that exists. Check routes in `src/pages/` and slugs in `src/content/cases/`.

## Slide layouts

Every slide may have `"kicker"` (small label above the title, e.g. `"2.3 Ideation tools"`) and
`"notes"`: an array of paragraphs shown only in the speaker-notes panel (S). Keep slides short and
put explanations, sources, examples and answers in notes.

| layout | Required | Optional | Limits |
|---|---|---|---|
| `title` | `title` | `subtitle` | first slide |
| `bullets` | `title`, `bullets[]` | `aside` | 1–6 bullets |
| `cards` | `title`, `cards[{heading, text}]` | `columns` (2/3/4), card `tag` ("Internal"/"External"…), `aside` | 2–8 cards |
| `flow` | `title`, `steps[{label}]` | step `sub`, `caption` | 2–6 steps |
| `table` | `title`, `headers[]`, `rows[[]]` | | 2–4 columns, ≤ 7 rows |
| `compare` | `title`, `columns[{heading, items[]}]` | `aside`, `link{label, href}` | 2–3 columns, ≤ 5 items each |
| `statement` | `text` | `cite` | one big line |
| `activity` | `title`, `prompt` | `minutes` (adds a classroom timer), `steps[]`, `link` | ≤ 5 steps |
| `close` | `title` | `subtitle` (QR caption), `actions[]` | last slide, ≤ 4 actions |

```json
{ "layout": "bullets", "kicker": "2.1 Jobs to be done", "title": "Customers hire products to get a job done",
  "bullets": ["Functional job", "Emotional job", "Social job"], "aside": "**Ask:** what job does a tea shop do at 6 a.m.?",
  "notes": ["Christensen's milkshake example …"] }

{ "layout": "activity", "kicker": "Class activity", "title": "Map one customer's pains", "minutes": 8,
  "prompt": "Pick a customer of a Bharatpur bakery. What are they trying to get done before 9 a.m.?",
  "steps": ["2 min alone", "4 min in pairs", "2 min share"],
  "link": { "label": "Open the empathy map", "href": "/toolkit/canvas/#empathy-map" },
  "notes": ["Model answer …"] }

{ "layout": "close", "kicker": "Class action", "title": "Before the next class",
  "subtitle": "Scan to open Chapter 2 on your phone.",
  "actions": ["Read Chapter 2", "Take the CaseDeck drill", "Bring one customer interview"] }
```

## Content rules

- Facts and examples come from the BizLab textbook chapter or a published case; no new statistics.
- No student names, no answer keys on the slides (answers go in notes), and no figures from founders' decks.
- About 25 words per slide at most; headings under 60 characters.
- Check at 360 px and in print (Ctrl/⌘ + P) before publishing.
