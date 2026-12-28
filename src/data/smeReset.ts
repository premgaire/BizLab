/**
 * The Profit & Respect Reset: 7-day course content for /toolkit/sme-reset/.
 * Source: docs/sme_reset_curriculum.md and _analytics/nepal_sme_problems_research.json.
 * Links use [text](/path) syntax, rendered by the page.
 */
export interface ResetDay {
  n: number;
  slug: string;
  title: string;
  term: string; // Nepali key term
  problem: string;
  source: { label: string; href: string };
  mirror: [string, string, string];
  action: string;
  minutes: number;
  template?: string; // template id
  links: { label: string; href: string }[];
}

export const RESET_DAYS: ResetDay[] = [
  {
    n: 1,
    slug: 'clean-safe',
    title: 'Clean and safe shop',
    term: 'सरसफाइ र सुरक्षा (sarsafai ra suraksha)',
    problem:
      'Food inspectors in Nepal keep finding the same things: pests in kitchens, expired ingredients in the store room, dirty cutting boards. In 2025-26 the Department of Commerce, Supplies and Consumer Protection found unhygienic food in 59 of the 261 hotels and restaurants it checked, more than the year before, and fines of Rs 2 to 2.5 lakh made the news. In workshops the problem looks different but comes from the same habit: welders who know they should wear goggles and gloves still work without them. Customers notice dirt and danger long before they notice your prices.',
    source: { label: 'Kathmandu Post, 2026', href: 'https://kathmandupost.com/money/2026/08/14/check-what-s-on-your-plate-growing-sale-of-unhygienic-food-rings-alarm-bells' },
    mirror: [
      'A customer could walk into my kitchen, store room or workshop right now and I would not be embarrassed.',
      'I check expiry dates and throw out old stock every week.',
      'Everyone in my shop, including me, uses gloves, masks or goggles where the work needs them.',
    ],
    action:
      'Walk through your shop the way an inspector would, from the door to the back room. Fix the three worst things you see right now: a dirty surface, an expired item, a blocked exit, a missing first-aid box. Then print the Daily Clean and Safe Checklist and stick it near the counter for tomorrow morning.',
    minutes: 8,
    template: 'clean-safe',
    links: [
      { label: 'Hamro Bhandari highway restaurant case', href: '/cases/hamro-bhandari-restaurant-naudanda/' },
      { label: 'SME-Meter health check', href: '/toolkit/sme-meter/' },
    ],
  },
  {
    n: 2,
    slug: 'customer-eyes',
    title: "See your shop through the customer's eyes",
    term: 'ग्राहक (grahak)',
    problem:
      'Most unhappy customers in Nepal never complain. They simply stop coming. Studies of restaurants and tourism businesses describe slow orders and staff who do not seem to care, while the owners believe service is fine. Meanwhile the busy shop two doors down is doing something different, and very few owners walk over to find out what it is.',
    source: { label: 'Nepalese tourism service quality study (NepJOL)', href: 'https://nepjol.info/index.php/jbm/article/view/46638' },
    mirror: [
      'I know the top three reasons customers choose my shop over the one nearby.',
      'My staff greet every customer and thank them when they leave.',
      'In the last month I visited a successful similar business to learn from it.',
    ],
    action:
      'Ask the next five customers one question: "What one thing would make you come back more often?" Write every answer down without arguing. Then spend five minutes as a customer at the busiest similar business near you and note one thing they do better, such as the greeting, the display, the speed or a QR code at the counter. Copy one thing this week.',
    minutes: 10,
    template: 'customer-sales',
    links: [
      { label: 'Kaffeine café case', href: '/cases/kaffeine-cafe-kathmandu/' },
      { label: 'Kathmandu Guest House case', href: '/cases/kathmandu-guest-house-thamel/' },
    ],
  },
  {
    n: 3,
    slug: 'real-cost',
    title: 'Know your real cost and cash',
    term: 'लागत र नाफा (lagat ra nafa)',
    problem:
      'The World Bank found that the average informal small business in Nepal makes about Rs 15,300 a month in profit, less than the minimum wage. Many owners do not know this about their own shop, because cash in the drawer feels like profit. Udharo (उधारो) makes it worse: goods leave the shop, the money does not come back on time, and the owner borrows to pay the supplier.',
    source: { label: 'World Bank, 2026', href: 'https://blogs.worldbank.org/en/endpovertyinsouthasia/what-nepal-s-smallest-businesses-reveal-' },
    mirror: [
      'I know what one plate, haircut, bag or job really costs me, including rent, staff, electricity and my own time.',
      'I write down cash in, cash out and udharo every day.',
      'I pay myself a fixed salary and know my profit after that salary.',
    ],
    action:
      'Pick your best-selling item and write its full cost on one line: materials or stock, plus wastage, packaging, a share of daily rent, staff and electricity, plus your own wage for the time it takes. Compare that with your price. Then list everyone who owes you udharo, with the amount, on one page.',
    minutes: 10,
    template: 'cost-price',
    links: [
      { label: 'Break-even calculator', href: '/toolkit/#break-even' },
      { label: 'Our Account: accounting software for SMEs (case)', href: '/cases/our-account-sme-accounting-software/' },
    ],
  },
  {
    n: 4,
    slug: 'price-value',
    title: 'Price for the value you give',
    term: 'मूल्य (mulya)',
    problem:
      'Most small Nepali businesses set prices by copying the market or adding a rough markup to the purchase price. When costs go up, owners absorb the loss for months because they fear customers will leave. Then they raise prices suddenly or quietly change labels, which looks unfair and can bring complaints and inspections under the Consumer Protection Act.',
    source: { label: 'Kathmandu Post, February 2026', href: 'https://kathmandupost.com/money/2026/02/05/government-warns-food-producers-traders-against-unfair-profits-as-prices-surge' },
    mirror: [
      'I review my prices at least twice a year based on my real costs.',
      'I can explain in one sentence why my product is worth its price.',
      'My prices are displayed clearly and every customer gets a bill.',
    ],
    action:
      'Find one item where your Day 3 costing shows thin or negative profit. Choose one of three moves: raise the price a little and say why ("fresh milk every morning", "trained stylist"), add something customers value and raise more, or stop selling it. Put a clear price list where customers can see it.',
    minutes: 8,
    template: 'cost-price',
    links: [
      { label: 'Jimbu Thakali case: a brand people pay more for', href: '/cases/jimbu-thakali-goes-global/' },
      { label: 'CaseDeck operations and unit economics deck', href: '/toolkit/casedeck/' },
    ],
  },
  {
    n: 5,
    slug: 'sell-confidently',
    title: 'Sell and negotiate with confidence',
    term: 'आत्मविश्वास (atmabishwas)',
    problem:
      'Reporting on Nepal\'s market credit crisis describes businesses giving longer udharo because they cannot compete on price, then waiting months to be paid. Many owners compete with credit and discounts instead of selling the value they offer. They do not suggest the extra item, the bigger pack or the follow-up visit because it feels pushy, and with suppliers and landlords they accept the first offer.',
    source: { label: 'Onlinekhabar: the market credit cycle', href: 'https://english.onlinekhabar.com/nepali-market-credit-cycle-control.html' },
    mirror: [
      'My staff and I suggest one useful extra item or service to most customers.',
      'I have asked a supplier for a better price or better credit terms in the last three months.',
      'I can say no to udharo politely without losing a good customer.',
    ],
    action:
      'Write one helpful upsell line for your shop and use it with every customer today, for example "Most customers take the 5 kg bag, it works out cheaper per kilo." Count how many say yes. Then practise one polite udharo line: "From this month we settle udharo every Friday. You can pay by QR."',
    minutes: 10,
    template: 'customer-sales',
    links: [
      { label: 'Tootle case: selling a new idea', href: '/cases/tootle-ride-sharing/' },
      { label: 'Chitwan dairy and the transport strike (case)', href: '/cases/nepal-transport-strike-chitwan-dairy/' },
    ],
  },
  {
    n: 6,
    slug: 'tax-growth',
    title: 'Tax as a growth tool',
    term: 'कर (kar)',
    problem:
      'Many owners see PAN and VAT as money taken from profit, so they avoid bills or stay unregistered. In a World Bank survey of informal firms, VAT was the tax most often named as a reason not to register. But without bills and records a business cannot show its real turnover to a bank, cannot sell to companies or government offices, and stays small. Registered micro-businesses in Nepal produce far more per worker than unregistered ones.',
    source: { label: 'World Bank Informal Sector Enterprise Survey 2024', href: 'https://microdata.worldbank.org/catalog/6712' },
    mirror: [
      'I give a bill for every sale.',
      'My prices already include the tax I am supposed to pay, so tax does not come out of my profit.',
      'I know what my business could do with a bank loan or a big company order that needs a PAN or VAT bill.',
    ],
    action:
      'Write down three customers, buyers or lenders you cannot reach today because you have no bills or registration. Check your yearly sales against the VAT registration threshold (reported as NPR 50 lakh for goods and NPR 30 lakh for services after the 2025 Finance Act; confirm with the Inland Revenue Department or your auditor). Book one conversation with an auditor this month.',
    minutes: 8,
    template: 'owner-reset',
    links: [
      { label: 'eSewa and F1Soft case', href: '/cases/esewa-f1soft-biswas-dhakal/' },
      { label: 'Our Account case', href: '/cases/our-account-sme-accounting-software/' },
    ],
  },
  {
    n: 7,
    slug: 'owner-first',
    title: 'The owner comes first: health, family, team',
    term: 'परिवार र टिम (pariwar ra team)',
    problem:
      'The owner opens and closes the shop every day, skips meals, takes no day off and mixes family money with business money. Trained staff leave within months, many of them for jobs abroad: Nepal issued more than 8 lakh foreign labour permits in 2024-25, and hotel owners in Bhairahawa say only about a third of their staff stay long-term. When the owner falls sick, the business stops.',
    source: { label: 'Kathmandu Post, 2025', href: 'https://kathmandupost.com/money/2025/07/03/hotels-struggle-to-retain-staff-as-trained-workers-flock-abroad' },
    mirror: [
      'I have at least half a day off every week and a health check every year.',
      'I look neat and professional at work, and so do my staff.',
      'My family and I discuss the business at a fixed time, and someone besides me can run the shop for a day.',
    ],
    action:
      'Choose one half-day off this week and tell your family and staff. Write the three most important jobs in your shop (opening, serving or making, closing) as short step lists so someone else can run them. Decide a fixed monthly salary for yourself and a fixed date for a monthly family business meeting.',
    minutes: 10,
    template: 'owner-reset',
    links: [
      { label: 'Kapurikant Karki social enterprise case', href: '/cases/kapurikant-karki-social-enterprise/' },
      { label: 'Retake SME-Meter to compare with Day 1', href: '/toolkit/sme-meter/' },
    ],
  },
];

export interface Template {
  id: string;
  title: string;
  np: string;
  use: string;
  days: number[];
}

export const TEMPLATES: Template[] = [
  { id: 'clean-safe', title: 'Daily Clean & Safe Checklist', np: 'दैनिक सरसफाइ र सुरक्षा जाँच', use: 'Ten checks for opening and closing, signed by the person on duty.', days: [1, 7] },
  { id: 'cash-udharo', title: 'Daily Cash & Udharo Sheet', np: 'दैनिक नगद र उधारो पाना', use: 'Five minutes every evening: cash, QR, expenses and who owes you what.', days: [3, 5] },
  { id: 'cost-price', title: 'Real Cost & Price Card', np: 'वास्तविक लागत र मूल्य कार्ड', use: 'Full cost of five items and a clear price decision for each.', days: [3, 4] },
  { id: 'customer-sales', title: 'Customer Voice & Sales Card', np: 'ग्राहकको आवाज र बिक्री कार्ड', use: 'Five customer answers, a peer-shop visit and your upsell and udharo lines.', days: [2, 5] },
  { id: 'owner-reset', title: "Owner's Weekly Reset Planner", np: 'मालिकको साप्ताहिक योजना', use: 'Day off, health, owner salary, family meeting, staff steps and tax readiness.', days: [6, 7] },
];

/** Static fallback for the benchmark while fewer than 10 complete responses exist. */
export const NATIONAL_FACTS = [
  { value: '52.7%', label: 'of 321 MSMEs in Chitwan and Makwanpur reported falling business', source: 'NRB, 2026', href: 'https://www.nrb.org.np/contents/uploads/2026/01/Present-Situation-of-MSMEs-in-Chitwan-and-Makwanpur-1.pdf' },
  { value: 'Rs 15,293', label: 'average monthly profit of an informal micro-business, below the minimum wage', source: 'World Bank, 2026', href: 'https://blogs.worldbank.org/en/endpovertyinsouthasia/what-nepal-s-smallest-businesses-reveal-' },
  { value: '59 of 261', label: 'hotels and restaurants inspected in 2025-26 were selling unhygienic food', source: 'Kathmandu Post, 2026', href: 'https://kathmandupost.com/money/2026/08/14/check-what-s-on-your-plate-growing-sale-of-unhygienic-food-rings-alarm-bells' },
  { value: '27–30%', label: 'of hotel staff in Bhairahawa stay long-term, owners report', source: 'Kathmandu Post, 2025', href: 'https://kathmandupost.com/money/2025/07/03/hotels-struggle-to-retain-staff-as-trained-workers-flock-abroad' },
];
