# Google Search Console audit, December 2026

Source: GSC Performance exports (Web search) downloaded 29 December 2026 for three properties. The raw ZIPs stay in the git-ignored `_analytics/gsc/`; this report quotes only aggregate figures.

| Property | Data window | Clicks | Impressions | Avg CTR | Notes |
|---|---|---:|---:|---:|---|
| biz.premgaire.com.np | 19–27 Dec (9 days) | 2 | 299 | 0.7% | New property: little history yet |
| bhm.premgaire.com.np | 19–27 Dec (9 days) | 4 | 417 | 1.0% | |
| premgaire.com.np (Domain property) | 13–27 Dec (15 days) | 10 | 916 | 1.1% | Includes both subdomains |

Nepal is the top country on every property (BizLab: 119 impressions at average position 8.4). The USA, India and the UK see BizLab pages far lower (average position 27–40), so their impressions rarely become clicks. Mobile ranks much better than desktop (BizLab: 12.6 vs 27.7).

A handful of queries are nonsense phrases ("abhorrent cabana", "languid igloo", "screeching opportunity review"). They look like automated or scraper traffic; ignore them.

---

## 1. Quick-win queries (position 5–20, CTR near zero)

Volumes are small because the properties are new, so treat these as direction, not proof. The changes below were applied in this pass.

| Query (GSC) | Impr. | Pos. | Page | Action taken |
|---|---:|---:|---|---|
| kfc in nepal | 1 (page: 28) | 9.5 | /cases/kfc-nepal-internal-analysis/ | New `<title>` "KFC in Nepal: Internal Analysis of Strengths and Weaknesses" and description that opens with "KFC in Nepal case study" |
| peter drucker 7 sources of innovation, drucker's sources of innovation, innovation sources | 4 (page: 21) | 18–24 | /academics/…-bba/seven-sources-of-innovation/ | New title "Peter Drucker's 7 Sources of Innovation, with Nepali Examples"; description lists all seven sources |
| esewa owner | 2 | 52 | /cases/esewa-f1soft-biswas-dhakal/ | Title now leads with "eSewa Founder Biswas Dhakal" |
| bcg matrix for coca cola, matrice bcg coca cola, coca cola bcg matrix 2023 | 33 (page: 39) | 45–58 | /cases/coca-cola-bcg-portfolio/ | Title "Coca-Cola BCG Matrix: Cash Cows, Stars and Question Marks"; description names the product in each quadrant. Position is low because big sites own this query; the page needs depth (see section 2) to move up |
| google 20 time, 20 percent time | 2 | 48–57 | /cases/google-20-percent-time/ | Title "Google 20% Time: Case Study on Emergent Strategy". The case does **not** cover the 70/20/10 rule, so the title does not claim it |
| titan business, titan company business | 2 | 39–66 | /cases/titan-company-innovation/ | Title "Titan Company Business Case: Innovation at a Tata Venture" |
| kaffeine nepal, sirubari homestay | 1 each | 8–10 | Kaffeine and Sirubari cases | Already well targeted; leave |

Sitewide: the 108 textbook pages all had the same templated description ("X: Unit 1 of … Free online textbook page with downloads, tools and Nepali cases."). They now use the first real paragraph of each page (about 150 characters), so the search snippet says what the page teaches. Pages can override it with `description:` in front matter.

**BHM quick wins (edit in the BHM repo):**

| Page | Impr. | Pos. | Suggestion |
|---|---:|---:|---|
| /chapter-5/international-business-strategies/ | 42 | 27.8 | Biggest BHM page by impressions. Match "international business strategy" / "types of international strategy in business": title "International Business Strategies: 4 Types with Hospitality Examples", a comparison table of global, multidomestic, transnational and international strategies, and a short FAQ |
| /chapter-4/opportunity-recognition/ | 36 | 15.3 | Got the only click for "what is opportunity recognition in entrepreneurship". Put a one-sentence definition in the first paragraph, and add "Opportunity Recognition: Meaning, Process and Examples" as the title |
| /chapter-3/entry-strategy-for-new-entry-exploitation/ | 24 | 7.8 | Page one, no clicks. Rewrite the title around "new entry" and "entry strategy" (queries "what is new entry", "entry method") |
| /chapter-4/methods-of-generating-ideas-and-solving-problems/ | 21 | 8.9 | Title "4 Methods of Generating Ideas: Brainstorming, Focus Groups…"; answer "which method is best in a team setting" directly |
| /chapter-4/barriers-to-creative-thinking/ | 19 | 15.8 | Numbered list of barriers near the top |
| /chapter-6/business-registration-process-in-nepal/ | 15 | 35.1 | Queries include "franchise business registration in nepal" and "online business registration in nepal": add sections on OCR online registration and franchise registration |
| /chapter-1/green-entrepreneurship/ | 10 | 9.4 | Query "green entrepreneurship meaning": lead with a definition |
| /chapter-5/barriers-to-international-trade/ | 8 | 13.5 | Query sits at position 7.9; a tighter title should earn clicks |

---

## 2. Top pages vs underperforming pages (BizLab)

**Earning attention:** the case library (/cases/, position 6.1), and the Tootle, Tiger Tops, Daraz, Hamro Bhandari and KFC Nepal cases (positions 6–10). Nepali cases rank on page one, while global cases (Coca-Cola, Starbucks, Google, Titan, Maruti) sit at positions 35–50, where established sites win.

**Expand first:**
1. **Coca-Cola BCG** (39 impressions, position 45): add a labelled BCG grid figure, a "how to draw it in an exam" box and a Nepali comparison (for example, a beverage portfolio in Nepal) with discussion answers kept for teachers.
2. **Drucker's seven sources** (21 impressions, position 21): add a summary table (source, meaning, Nepali example) and links from the Unit 1 summary and the IdeaBank guide.
3. **Starbucks 2008** and **Google 20% time** (positions 37–38): add internal links from the Strategic Management course page and related textbook pages, plus a short FAQ section.

**Zero impressions so far:** 114 of 191 sitemap URLs, including **every toolkit page**, all Comeback Lab days and 65 textbook pages. With only nine days of data this mostly means "not yet tested by Google". It also confirms that the tool pages needed static prose: before this pass the new SimLab page had about 580 words of HTML. Every tool page now has 1,000+ words of static, Nepal-grounded guide text (section 4).

---

## 3. Cross-subdomain opportunities

The three sites share an author and topics but barely link to each other.

- **Done (BizLab → BHM):** 11 BizLab textbook pages now show "Same topic, hospitality and tourism examples" links to the matching BHM chapter (opportunity recognition, sources of ideas, creativity, idea generation, business registration, Business Model Canvas, corporate entrepreneurship, economic development, entrepreneurship in Nepal). Every target URL appears in the BHM GSC export, so all are live and indexed. The list is `BHM_RELATED` in `src/lib/textbook.ts`.
- **Already there:** the Sirubari, Hamro Bhandari, Kathmandu Guest House, Tiger Tops and Jimbu Thakali cases credit and link the BHM chapter they adapt.
- **To do in the BHM repo (BHM → BizLab):** link /chapter-4/opportunity-recognition/ to BizLab's opportunity-recognition page and IdeaBank; /chapter-7/business-model-canvas/ to the BizLab Canvas Builder; /chapter-6/business-registration-process-in-nepal/ to BizLab's legal-forms page; and the BHM cases index to BizLab's Nepali cases filter (/cases/?region=Nepal).
- **To do on premgaire.com.np:** the homepage ranks at position 5 for the author's name. Add clear cards linking to BizLab and BHM, and link /publications/ entries to the BizLab pages that apply them (for example the MBA startup simulation paper → /toolkit/simlab/).

---

## 4. Missing or unindexed routes

GSC Performance lists only pages that received impressions, so this is not a full index report. Use **Pages → Indexing** in GSC for that.

| Finding | Status |
|---|---|
| `/academics/bba/` shows in GSC (2 impressions, position 3) | Old URL; already a 301 to /academics/courses/entrepreneurship-innovation-bba/ in `public/_redirects`. Will drop out |
| `/academics/courses/` shows in GSC | Intentionally `noindex` (duplicate of /academics/) and excluded from the sitemap |
| `.pptx` and `.xlsx` downloads appear in search | Fine: they are public teaching files |
| Sitemap vs build | 191 indexable pages in `sitemap-0.xml`; the 6 pages left out are all `noindex` (404, the tracker, /academics/courses/, thin insights listings and the slides index) |
| `/privacy/` | Not a route (the page is /privacy-policy/); added a 301 so the common guess works |

---

## 5. What changed in this pass

- **Robots:** `public/robots.txt` names Googlebot and Mediapartners-Google explicitly, blocks only `/api/` for crawlers, and points to the sitemap index.
- **Social cards:** new `public/og-default.png` (1200×630); every page now has `og:image`, `og:locale` and a large Twitter card, including the projector slides.
- **Structured data:** `Course` on the 7 course pages; `WebSite` + `Organization` + `Person` on the homepage; `ProfilePage` on /about/; `Article` on insight articles. Existing `Article` (cases, textbook) and `FAQPage` (tools) kept. Every block parses as valid JSON.
- **E-E-A-T:** case and textbook bylines now read "Prem Nath Gaire, Lecturer, Boston International College (affiliated with Pokhara University)", linking to /about/. Tool guides and the SME Reset have the same byline and a reviewed date.
- **Thin pages:** tool guides now include Who this is for, Step by step, a Nepali worked example, Common mistakes and a `<details>` FAQ (SimLab, SimLab Classic, SME-Meter, IdeaBank, PitchReady, CaseDeck, Canvas Builder). /collaborate/ grew from about 160 to about 600 words.
- **Titles and descriptions:** quick-win overrides (section 1); textbook descriptions from page text; tool-page descriptions trimmed to 160 characters; course textbook titles shortened under 60 characters.

## 6. Next steps

1. Re-submit `https://biz.premgaire.com.np/sitemap-index.xml` in GSC, then use URL Inspection → Request indexing for /toolkit/simlab/, /toolkit/ideabank/, /toolkit/sme-meter/ and /toolkit/canvas/.
2. Re-export Performance data in late January 2027 (28 days) and compare the six retitled pages.
3. The 14 Comeback Lab day titles run 77–93 characters, and their pages hold about 340 words of static text. Shorten the title template and add a short worked example to each day.
4. Apply the BHM and premgaire.com.np items above in their own repositories.
