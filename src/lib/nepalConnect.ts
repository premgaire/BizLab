/**
 * BizLab Nepal Connect: offer settings and page content.
 *
 * To go live with payments and sign-ups, fill in the two settings below and rebuild:
 *   checklistFormEndpoint  a Formspree form URL (https://formspree.io/f/xxxxxxx) or any endpoint that
 *                          accepts a JSON POST of { email, role, country, interest }. While blank,
 *                          the form opens the visitor's email app with a ready-made request instead.
 *   kitCheckoutUrl         the Gumroad or Lemon Squeezy product link for the $49 kit. While blank,
 *                          the kit button reads "Get notified at launch" and goes to the sign-up form.
 * Update the privacy policy when a form service starts collecting email addresses.
 */
export const NEPAL_CONNECT = {
  checklistFormEndpoint: '',
  kitCheckoutUrl: '',
  advisoryHref: '/contact/?topic=diaspora-advisory',
  kitPrice: 49,
  advisoryPrice: 199,
  /** Working days from receiving the materials to the written memo. Confirm before launch. */
  advisoryDays: '7 working days',
};

export const MISTAKES: { title: string; why: string }[] = [
  {
    title: 'Putting the business in a relative’s name',
    why: 'Informal “nominee” ownership leaves you with no legal claim if the relationship sours, and money that never entered as your investment cannot leave as your profit.',
  },
  {
    title: 'Sending the money through informal channels',
    why: 'Hundi transfers are illegal, and only capital that comes in through banks and is properly recorded and approved can later be repatriated with its returns.',
  },
  {
    title: 'Ignoring which investment route applies to you',
    why: 'A Nepali citizen living abroad and a foreign citizen of Nepali origin invest under different rules, with different approvals, open sectors and repatriation rights. Check before the first transfer.',
  },
  {
    title: 'Skipping due diligence on the local partner',
    why: 'Check company registration, PAN and VAT status, tax clearance, existing loans, court cases and references. Goodwill and family ties are not a substitute.',
  },
  {
    title: 'Investing without a shareholder agreement',
    why: 'Write down decision rights, who manages day to day, dividend policy, deadlock and exit terms before money moves, while everyone still agrees.',
  },
  {
    title: 'A financial model with no Nepali taxes or costs in it',
    why: 'VAT, corporate income tax, withholding tax, social security contributions, the festival allowance and import duties change the numbers. So do realistic approval timelines.',
  },
  {
    title: 'Running it from abroad without controls',
    why: 'Use joint bank signatories, monthly management accounts, an accountant who reports to you, and spending limits that need your approval. Trust, but verify.',
  },
];

export const KIT_CONTENTS: { title: string; detail: string }[] = [
  { title: 'Entity & FDI checklist', detail: 'Step-by-step route from company registration to investment approval, with the documents each office asks for.' },
  { title: 'Partner Due Diligence Scorecard', detail: 'A weighted scorecard to assess a Nepali co-founder, operator or target business before you commit.' },
  { title: '3-year Nepal-tax-aware financial model', detail: 'An Excel model with VAT, income tax, withholding, staff costs and festival allowance built in, so the numbers survive local reality.' },
  { title: 'Cross-border case briefs', detail: 'Short briefs on how founders and investors entered, scaled or stumbled in Nepal, with the lesson for remote owners.' },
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
