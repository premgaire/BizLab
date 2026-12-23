/**
 * BizLab Nepal Connect: offer settings and page content.
 *
 * To go live with payments and sign-ups, fill in the settings below and rebuild:
 *   checklistFormEndpoint  a Formspree form URL (https://formspree.io/f/xxxxxxx) or any endpoint that
 *                          accepts a JSON POST of { email, role, country, interest }. While blank,
 *                          the form opens the visitor's email app with a ready-made request instead.
 *   kitCheckoutUrl         the Gumroad checkout link for the $49 Remote Playbook (Product A). While blank,
 *                          the kit button reads "Get notified at launch" and goes to the sign-up form.
 *   advisoryCheckoutUrl    the Gumroad checkout link for the $199 Sanity Check (Product B). While blank,
 *                          the advisory button opens the contact-page enquiry instead.
 * Update the privacy policy when a form service starts collecting email addresses.
 */
export const NEPAL_CONNECT = {
  checklistFormEndpoint: '',
  /** Gumroad checkout link for Product A, the $49 Remote Playbook. Blank: the button collects launch sign-ups. */
  kitCheckoutUrl: '',
  /** Gumroad checkout link for Product B, the $199 Sanity Check. Blank: the button opens the contact enquiry. */
  advisoryCheckoutUrl: '',
  advisoryHref: '/contact/?topic=diaspora-advisory',
  kitPrice: 49,
  advisoryPrice: 199,
  /** From receiving the materials to the written memo. */
  advisoryDays: '5 business days',
};

export const DISCLAIMER = 'Educational and strategic framework—not formal legal or tax advice.';

export const MISTAKES: { title: string; why: string }[] = [
  {
    title: 'Investing on Trust Instead of Paperwork',
    why: 'Many diaspora investments start with “just send the money, we’ll handle registration.” Without a signed Shareholders’ Agreement, clear vesting/exit clauses, and defined management roles, you have zero leverage when cash runs tight.',
  },
  {
    title: 'Ignoring the Repatriation Reality',
    why: 'Sending capital into Nepal is straightforward; bringing profits or principal back out in USD/AUD/GBP is strictly regulated. If you don’t route funds properly through FDI channels via Nepal Rastra Bank from Day 1, expect major friction when repatriating dividends.',
  },
  {
    title: 'Using Foreign Cost Benchmarks for Nepali Revenue',
    why: 'A café or SaaS model that works in Sydney or Dallas breaks in Kathmandu or Pokhara if you misprice local purchasing power, underestimate Dashain/Tihar/monsoon seasonality, or forget how fast CAC climbs once initial novelty fades.',
  },
  {
    title: 'Underestimating “Hidden” Operating Friction',
    why: 'Rent is rarely your biggest shock—it’s staff turnover (many skilled employees emigrate within 12–18 months), supply-chain delays during strikes or landslides, and slow receivables collection from B2B or institutional clients.',
  },
  {
    title: 'Managing Remotely Without Weekly Cash Visibility',
    why: 'Monthly WhatsApp updates like “sales are good” hide cash-flow trouble. Insist on separated bank accounts, digital POS/QR (Fonepay/eSewa) reconciliation, and a weekly cash-in/cash-out dashboard.',
  },
  {
    title: 'Picking the Wrong Entity or Partner Structure',
    why: 'Jumping straight into a complex Pvt. Ltd. or co-owning 50/50 deadlocks decisions. Know when a 51/49 structure, a revenue-share pilot, or a local management contract protects both sides better.',
  },
  {
    title: 'Skipping Tax & Compliance Discipline Early',
    why: 'Treating PAN/VAT registration, TDS, audit filings, and labor laws as “things we’ll fix later” turns a growing business into a frozen bank account or penalty bill right when you want to scale.',
  },
];

export const KIT_CONTENTS: { title: string; detail: string }[] = [
  { title: 'Entry & Structure Guide', detail: 'Sole proprietorship vs Pvt. Ltd. vs NRN/FDI: which route fits your money, control and exit plans.' },
  { title: '25-Question Partner Due Diligence Scorecard', detail: 'Assess a Nepali co-founder, operator or target business before you commit.' },
  { title: '3-Year Nepal-Ready Excel Financial Model', detail: 'NPR/USD, VAT/PAN, seasonality and runway built in, so the numbers survive local reality.' },
  { title: 'Remote Governance Weekly Operator Reporting Template', detail: 'The weekly report your operator sends so you see cash, sales and issues without chasing.' },
  { title: 'Cross-Border Case Briefs', detail: 'eSewa, Tootle, CG Hospitality, Daraz Nepal and Jimbu Thakali: what each teaches a remote owner.' },
];

export const ADVISORY_STEPS: { title: string; detail: string }[] = [
  { title: 'Submit your brief', detail: 'Send the pitch deck, concept note, financials or term sheet you are weighing.' },
  { title: 'Independent audit', detail: 'An academic and market stress-test of the model, numbers, partners and risks.' },
  { title: 'Memo + debrief', detail: 'A 2–3 page written Risk & Opportunity Memo and a 45-minute debrief with a Go / No-Go / Negotiate view, within 5 business days.' },
];

/** Published BizLab cases shown as the case library preview, with the lesson for a cross-border reader. */
export const CONNECT_CASES: { slug: string; lesson: string }[] = [
  { slug: 'esewa-f1soft-biswas-dhakal', lesson: 'Owning the payment rails, not just an app, made eSewa the network others plug into.' },
  { slug: 'daraz-nepal-strategic-intent', lesson: 'A global parent still had to build local logistics and payments, and local rivals keep testing it.' },
  { slug: 'tootle-ride-sharing', lesson: 'Regulation can lag a business model by decades: price legal risk into the plan from day one.' },
  { slug: 'cg-hospitality-international-expansion', lesson: 'How a Nepali business family turned a home-market base into hotels across about a dozen countries.' },
  { slug: 'jimbu-thakali-goes-global', lesson: 'Taking a Nepali brand abroad: the choice to own and run the first overseas outlet directly.' },
  { slug: 'sirubari-model-tourism-village', lesson: 'Community trust and local partners came before capital, and shaped a national tourism model.' },
];
