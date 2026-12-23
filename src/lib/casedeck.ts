/**
 * CaseDeck: revision flashcards and 5-question drills for Pokhara University courses.
 * The MGT 115 Key Terms deck is generated from the Comeback Lab terms (src/data/comeback/mgt115-terms.json).
 * Everything is built into the page; progress is kept in the browser only.
 *
 * Each card has a front (a concept question or a short scenario), a back (a definition plus a
 * Nepali example), and a drill cue: a one-line situation whose answer is the card's title.
 * Drill distractors are other titles from the same deck. Examples are illustrative: people and
 * firms named only by trade ("a Pokhara café") are hypothetical.
 */

export interface Card {
  id: string;
  title: string;
  kind: 'concept' | 'scenario';
  front: string;
  def: string;
  eg: string;
  cue: string;
}

export interface Deck {
  /** Label for the example on the back of each card. Default: "Nepali example". */
  egLabel?: string;
  id: string;
  title: string;
  code: string;
  icon: string;
  blurb: string;
  courseHref: string;
  cards: Card[];
}

export const DECKS: Deck[] = [
  {
    id: 'entrepreneurship',
    title: 'Entrepreneurship & Innovation',
    code: 'MGT 115 / MGT 548',
    icon: '🚀',
    blurb: 'Effectuation, MVPs, canvases, bootstrapping, term sheets and pivots.',
    courseHref: '/academics/courses/entrepreneurship-innovation-mba/',
    cards: [
      {
        id: 'effectuation',
        title: 'Effectuation',
        kind: 'concept',
        front: 'What is effectuation, and how is it different from causal (plan-first) thinking?',
        def: 'Sarasvathy’s logic of expert entrepreneurs: start from the means you already have (who you are, what you know, whom you know) and let goals emerge, instead of fixing a goal first and then finding the means.',
        eg: 'A Bhaktapur potter with a kiln, a few hotel contacts and a cousin abroad starts selling to those hotels and online, rather than writing a five-year export plan first.',
        cue: 'A founder starts from her skills and contacts and lets the business goal take shape as partners join.',
      },
      {
        id: 'affordable-loss',
        title: 'Affordable loss',
        kind: 'scenario',
        front: 'Sita will only put in Rs 3 lakh and six months of evenings to test her tea brand. If it fails, she can live with that. Which effectuation principle is this?',
        def: 'Decide how much you are willing to lose (money, time, reputation) rather than chasing the biggest expected return. It keeps experiments small and survivable.',
        eg: 'Testing an Ilam orthodox-tea brand at Kathmandu weekend markets before signing a shop lease.',
        cue: 'A founder caps the experiment at what she could lose without real harm, instead of forecasting returns.',
      },
      {
        id: 'mvp',
        title: 'Minimum Viable Product (MVP)',
        kind: 'concept',
        front: 'What is an MVP, and what is it for?',
        def: 'The smallest version of a product that lets you learn, with the least effort, whether customers really want it. Its goal is validated learning, not a cut-down launch.',
        eg: 'Before building an app, a Lalitpur tiffin service takes orders on a Facebook page and a Google Form for two weeks to see who orders twice.',
        cue: 'A team takes orders by Viber and a form for two weeks to test demand before writing any code.',
      },
      {
        id: 'bmc-vs-lean',
        title: 'Business Model Canvas vs Lean Canvas',
        kind: 'concept',
        front: 'Business Model Canvas or Lean Canvas: what is the difference, and when would you use each?',
        def: 'The BMC (Osterwalder) maps how an existing or planned business creates and captures value, including partners, activities and resources. The Lean Canvas (Maurya) swaps those for Problem, Solution, Key Metrics and Unfair Advantage, to test a new, uncertain idea.',
        eg: 'A long-running Pokhara hotel maps its partners and channels on a BMC; a student team with a new trekking-gear rental idea starts on a Lean Canvas.',
        cue: 'An untested startup idea needs boxes for Problem, Key Metrics and Unfair Advantage rather than Key Partners.',
      },
      {
        id: 'bootstrapping',
        title: 'Bootstrapping',
        kind: 'concept',
        front: 'What does it mean to bootstrap a startup? Give one advantage and one risk.',
        def: 'Building the business on the founders’ own savings and customer revenue, without outside investors. You keep control and stay frugal, but growth can be slow and cash is always tight.',
        eg: 'A Chitwan web studio funds itself from client projects, using advance payments to cover salaries instead of raising equity.',
        cue: 'Founders grow on their own savings and customer advances, giving up no equity.',
      },
      {
        id: 'term-sheet',
        title: 'Term sheet',
        kind: 'concept',
        front: 'What is a term sheet, and name three things it usually covers.',
        def: 'A short, mostly non-binding document setting out the main terms of an investment before the legal agreements: valuation and amount, equity stake, board seats, liquidation preference, and investor rights such as anti-dilution or veto rights.',
        eg: 'Before a Kathmandu edtech closes its seed round, the investor sends a two-page term sheet setting the valuation, a board seat and a 1x liquidation preference.',
        cue: 'A short pre-deal document sets valuation, board seats and liquidation preference before lawyers draft the full agreements.',
      },
      {
        id: 'post-money',
        title: 'Pre-money and post-money valuation',
        kind: 'scenario',
        front: 'An investor puts Rs 1 crore into a startup valued at Rs 4 crore pre-money. What is the post-money valuation, and what stake does the investor get?',
        def: 'Post-money = pre-money + new investment = Rs 5 crore. Investor stake = investment ÷ post-money = 1 ÷ 5 = 20%.',
        eg: 'The founders, who held 100%, now hold 80% of a company worth Rs 5 crore on paper.',
        cue: 'Rs 1 crore invested at Rs 4 crore pre-money gives the investor 20% of a Rs 5 crore company.',
      },
      {
        id: 'zoom-in-pivot',
        title: 'Zoom-in pivot',
        kind: 'scenario',
        front: 'A farm-management app finds farmers only use its price-alert feature, so the team drops everything else and becomes a price-alert service. Which pivot is this?',
        def: 'A zoom-in pivot: one feature of the product becomes the whole product. (Its opposite, a zoom-out pivot, turns the whole product into one feature of something larger.)',
        eg: 'Only the daily Kalimati vegetable-price SMS gets used, so it becomes the product.',
        cue: 'One feature turns out to be the only thing customers value, so it becomes the whole product.',
      },
      {
        id: 'segment-pivot',
        title: 'Customer-segment pivot',
        kind: 'scenario',
        front: 'A booking tool built for tourists keeps getting sign-ups from local salons instead. The team rebuilds the pitch around salons. Which pivot is this?',
        def: 'A customer-segment pivot: the product solves a real problem, but for a different customer than planned, so the startup switches to that segment.',
        eg: 'A Thamel tour-booking app finds Kathmandu beauty parlours want it for appointments and re-launches for them.',
        cue: 'The product works, but for a different customer group than planned, so the startup changes who it sells to.',
      },
      {
        id: 'pmf',
        title: 'Product-market fit',
        kind: 'concept',
        front: 'What is product-market fit, and name one sign that you have it.',
        def: 'Being in a good market with a product that satisfies it: customers buy, come back and tell others without heavy pushing. Signs include strong repeat use, word-of-mouth growth and customers who would be very disappointed to lose you.',
        eg: 'A Butwal grocery-delivery service sees most first-time customers reorder within two weeks and new ones arriving through referrals.',
        cue: 'Customers keep reordering and bring friends without paid ads: demand is pulling the product.',
      },
    ],
  },
  {
    id: 'strategy',
    title: 'Strategic Management',
    code: 'MGT 119 / MGT 550',
    icon: '♟️',
    blurb: 'Five Forces, VRIO, Ansoff, Blue Ocean, BCG and generic strategies.',
    courseHref: '/academics/courses/strategic-management/',
    cards: [
      {
        id: 'five-forces',
        title: 'Porter’s Five Forces',
        kind: 'concept',
        front: 'Name Porter’s Five Forces. What do they tell you about an industry?',
        def: 'Rivalry among competitors, threat of new entrants, threat of substitutes, bargaining power of buyers, and bargaining power of suppliers. Together they show how attractive (profitable) an industry is likely to be.',
        eg: 'For Nepali instant noodles: intense rivalry among brands, retailers with strong buyer power, and substitutes such as biscuits and local snacks.',
        cue: 'An analyst checks rivalry, entrants, substitutes, buyer power and supplier power to judge an industry’s profitability.',
      },
      {
        id: 'substitutes',
        title: 'Threat of substitutes',
        kind: 'scenario',
        front: 'Ride-hailing apps cut demand for metered taxis in Kathmandu. Which of the Five Forces does this show?',
        def: 'The threat of substitutes: a different product or service meets the same need, capping the prices the industry can charge.',
        eg: 'Taxis compete not only with each other but with ride-hailing bikes and cars that meet the same need for a quick ride.',
        cue: 'A different kind of service meets the same need and caps what an industry can charge.',
      },
      {
        id: 'vrio',
        title: 'VRIO framework',
        kind: 'concept',
        front: 'What does VRIO stand for, and when does a resource give a sustained competitive advantage?',
        def: 'Valuable, Rare, costly to Imitate, and Organised to capture value. Only a resource that passes all four gives a sustained competitive advantage; failing a later test gives parity or a temporary edge.',
        eg: 'A trekking agency’s long relationships with experienced Sherpa guides are valuable, rare and hard to copy; with good booking systems, it is organised to exploit them.',
        cue: 'A resource is tested on whether it is valuable, rare, hard to copy and backed by the organisation.',
      },
      {
        id: 'market-penetration',
        title: 'Ansoff: market penetration',
        kind: 'scenario',
        front: 'A Kathmandu bakery runs loyalty cards and morning combos to sell more of its existing bread to its existing customers. Which Ansoff strategy is this?',
        def: 'Market penetration: existing products in existing markets. It is the lowest-risk cell of the Ansoff Matrix (others: market development, product development, diversification).',
        eg: 'Loyalty stamps and combo deals to raise visits from current neighbourhood customers.',
        cue: 'A firm sells more of its current products to its current customers through promotions and loyalty.',
      },
      {
        id: 'diversification',
        title: 'Ansoff: diversification',
        kind: 'scenario',
        front: 'A Nepali cement maker opens a chain of hotels. Where does this sit on the Ansoff Matrix, and why is it risky?',
        def: 'Diversification: new products in new markets. It is the riskiest cell because the firm has experience of neither the product nor the customers.',
        eg: 'Several Nepali business groups run very different businesses side by side, from manufacturing to hospitality and banking.',
        cue: 'A company enters a business where both the product and the customers are new to it.',
      },
      {
        id: 'blue-ocean',
        title: 'Blue Ocean Strategy',
        kind: 'concept',
        front: 'What is a blue ocean, and what tool helps you create one?',
        def: 'Kim and Mauborgne’s idea of making competition irrelevant by creating uncontested market space, offering differentiation and low cost together. The ERRC grid (Eliminate, Reduce, Raise, Create) helps redesign the offer.',
        eg: 'A homestay network that drops hotel frills (eliminate), cuts prices (reduce), and adds village cooking and farming experiences (create) for travellers who want something local.',
        cue: 'A firm uses Eliminate-Reduce-Raise-Create to open uncontested market space instead of fighting rivals.',
      },
      {
        id: 'bcg',
        title: 'BCG Matrix',
        kind: 'concept',
        front: 'What are the two axes of the BCG Matrix, and its four quadrants?',
        def: 'Market growth rate (vertical) and relative market share (horizontal). Stars: high growth, high share. Cash cows: low growth, high share. Question marks: high growth, low share. Dogs: low growth, low share.',
        eg: 'A dairy group’s plain packaged milk may be a cash cow, while its new flavoured yoghurt is a question mark.',
        cue: 'A portfolio is plotted by market growth and relative market share into four quadrants.',
      },
      {
        id: 'cash-cow',
        title: 'Cash cow',
        kind: 'scenario',
        front: 'A bank’s long-established savings product leads a slow-growing market and generates steady profit. What is it in BCG terms, and what should the bank do with it?',
        def: 'A cash cow: high relative share in a low-growth market. Milk it efficiently and use its cash to fund stars and promising question marks.',
        eg: 'Steady savings-account income funds a bank’s newer digital-wallet push.',
        cue: 'A market leader in a slow-growing market produces steady cash that funds newer products.',
      },
      {
        id: 'generic',
        title: 'Porter’s generic strategies',
        kind: 'concept',
        front: 'Name Porter’s three generic strategies. What does “stuck in the middle” mean?',
        def: 'Cost leadership, differentiation, and focus (cost focus or differentiation focus on a narrow segment). A firm that pursues none clearly is “stuck in the middle”: neither cheapest nor distinctive.',
        eg: 'A budget Thamel guesthouse competes on cost; a boutique Patan heritage hotel differentiates; a trekking lodge serving only climbing expeditions is a focuser.',
        cue: 'A firm must choose between lowest cost, a distinctive offer, or serving one narrow segment.',
      },
      {
        id: 'focus',
        title: 'Focus strategy',
        kind: 'scenario',
        front: 'A Pokhara shop sells only premium paragliding gear to pilots and schools. Which generic strategy is this?',
        def: 'A focus strategy (here, differentiation focus): serving a narrow segment better than broad competitors can.',
        eg: 'A specialist gear shop wins pilots that general outdoor stores serve poorly.',
        cue: 'A business serves one narrow customer niche better than broad competitors can.',
      },
    ],
  },
  {
    id: 'environment',
    title: 'Business Environment & Nepal Context',
    code: 'MGT 120 / MGT 550',
    icon: '🏛️',
    blurb: 'PESTLE, monetary vs fiscal policy, FDI, PAN and VAT, the informal economy.',
    courseHref: '/academics/courses/business-environment-nepal/',
    cards: [
      {
        id: 'pestle',
        title: 'PESTLE analysis',
        kind: 'concept',
        front: 'What does PESTLE stand for, and what is it used for?',
        def: 'Political, Economic, Social, Technological, Legal and Environmental factors: a checklist for scanning the external macro-environment a business cannot control but must respond to.',
        eg: 'A Nepali EV importer scans customs-duty policy (political/legal), fuel prices (economic), urban attitudes (social), charging networks (technological) and air pollution (environmental).',
        cue: 'A firm scans political, economic, social, technological, legal and environmental forces outside its control.',
      },
      {
        id: 'legal-vs-political',
        title: 'Legal vs political factors',
        kind: 'scenario',
        front: 'A new labour law raises the minimum wage. Is this a political or a legal factor in PESTLE?',
        def: 'Legal: the law in force (labour, tax, company and consumer law). Political factors are government direction and stability that lead to such laws. The new wage law itself is legal; the government’s decision to push it is political.',
        eg: 'A Kathmandu garment unit recalculates its wage bill after a minimum-wage revision.',
        cue: 'A law already in force, such as a revised minimum wage, changes a firm’s costs.',
      },
      {
        id: 'monetary',
        title: 'Monetary policy',
        kind: 'concept',
        front: 'What is monetary policy, and who sets it in Nepal?',
        def: 'Managing the money supply, interest rates and credit to keep prices stable and support growth. In Nepal it is set by Nepal Rastra Bank, the central bank, which announces it every fiscal year.',
        eg: 'When NRB tightens rules on lending for imports or property, banks lend less and loan rates tend to rise.',
        cue: 'The central bank changes interest rates and credit rules to control inflation.',
      },
      {
        id: 'fiscal',
        title: 'Fiscal policy',
        kind: 'concept',
        front: 'What is fiscal policy, and where do you see it in Nepal?',
        def: 'Government decisions on taxes, spending and borrowing. In Nepal it is set by the government through the Ministry of Finance, chiefly in the federal budget presented to Parliament on Jestha 15 each year.',
        eg: 'The budget may raise excise duty on tobacco or fund new roads: both are fiscal policy.',
        cue: 'The government changes taxes and public spending in the annual budget.',
      },
      {
        id: 'monetary-vs-fiscal',
        title: 'Monetary vs fiscal policy',
        kind: 'scenario',
        front: 'Two news headlines: “Central bank raises policy rate” and “Budget increases capital spending on highways”. Which is monetary and which is fiscal?',
        def: 'The policy-rate rise is monetary policy (central bank, money and credit). The highway spending is fiscal policy (government, taxes and spending).',
        eg: 'A Butwal manufacturer feels the first through higher loan interest, the second through more construction demand.',
        cue: 'One headline is about the central bank’s interest rate, the other about the government budget.',
      },
      {
        id: 'fdi',
        title: 'Foreign direct investment (FDI)',
        kind: 'concept',
        front: 'What is FDI, and how is it different from buying shares on the stock market?',
        def: 'A long-term investment by a foreign company or investor that gives lasting interest and some control in a business abroad, such as a factory or a joint venture. Portfolio investment buys shares without control. In Nepal, FDI is governed mainly by the Foreign Investment and Technology Transfer Act, 2019 (FITTA).',
        eg: 'Foreign telecom, cement and hydropower investors have set up or bought stakes in companies in Nepal.',
        cue: 'A foreign company builds or buys a controlling stake in a factory in Nepal.',
      },
      {
        id: 'pan',
        title: 'PAN (Permanent Account Number)',
        kind: 'concept',
        front: 'What is a PAN in Nepal, and who needs one?',
        def: 'A unique taxpayer number issued by the Inland Revenue Department. Businesses need one to register for tax and issue proper bills; individuals need one for salaried work, some transactions and filing returns.',
        eg: 'A new Lalitpur design studio gets its PAN from the IRD before invoicing its first corporate client.',
        cue: 'A new business gets a taxpayer number from the Inland Revenue Department before it starts billing.',
      },
      {
        id: 'vat',
        title: 'VAT (value added tax)',
        kind: 'concept',
        front: 'How does VAT work in Nepal, and what is the standard rate?',
        def: 'A tax on the value added at each stage of supply, at a standard rate of 13% in Nepal. A registered business charges VAT on sales, deducts the VAT it paid on purchases (input credit) and pays the difference to the IRD. Registration is required above a turnover threshold set by law.',
        eg: 'A furniture maker charges 13% VAT on a sale, subtracts the VAT it paid on timber and hardware, and deposits the rest.',
        cue: 'A business charges 13% on sales, deducts the tax it paid on inputs and deposits the difference.',
      },
      {
        id: 'informal',
        title: 'Informal economy',
        kind: 'concept',
        front: 'What is the informal economy, and why does it matter for business in Nepal?',
        def: 'Economic activity that is not registered, taxed or covered by labour protection, such as unregistered shops, street vending and casual labour. In Nepal it employs a large share of workers. It limits tax revenue, access to credit and worker protection, and formal firms often compete with it on price.',
        eg: 'A street vendor in Asan with no PAN, no bills and no access to a bank loan.',
        cue: 'A street vendor runs a business with no registration, no tax bills and no bank credit.',
      },
      {
        id: 'remittance',
        title: 'Remittance economy',
        kind: 'scenario',
        front: 'Money sent home by Nepalis working abroad has been around a quarter of GDP in recent years. Name one way this shapes business in Nepal.',
        def: 'Remittances raise household spending and foreign-exchange reserves but can feed imports more than local production. Businesses see strong demand in consumer goods, real estate, education and money-transfer services, and feel it when migration flows change.',
        eg: 'Mobile phones, motorbikes and housing in remittance-receiving districts; a booming market for money-transfer and wallet services.',
        cue: 'Household income from family members working abroad drives consumer spending and imports.',
      },
    ],
  },
  {
    id: 'operations',
    title: 'Operations & Unit Economics',
    code: 'MGT 116 / MGT 546',
    icon: '⚙️',
    blurb: 'Break-even, CAC and LTV, burn rate and runway, JIT and bottlenecks.',
    courseHref: '/academics/courses/operations-management/',
    cards: [
      {
        id: 'break-even',
        title: 'Break-even point',
        kind: 'scenario',
        front: 'A momo stall has fixed costs of Rs 1,20,000 a month, sells a plate for Rs 250, and each plate costs Rs 100 to make. How many plates must it sell a month to break even?',
        def: 'Break-even units = fixed costs ÷ (price − variable cost per unit) = 1,20,000 ÷ 150 = 800 plates a month. Below that the stall loses money; above it, each plate adds Rs 150 profit.',
        eg: 'For a momo stall near Kathmandu’s New Road, that is about 27 plates a day over a 30-day month.',
        cue: 'Fixed costs divided by the margin on each unit gives the sales needed to cover all costs.',
      },
      {
        id: 'contribution',
        title: 'Contribution margin',
        kind: 'concept',
        front: 'What is contribution margin, and why does it matter for pricing?',
        def: 'Price minus variable cost per unit: what each sale contributes to fixed costs and then profit. A low contribution margin means you need huge volume just to break even.',
        eg: 'A Rs 250 momo plate with Rs 100 of ingredients and packaging contributes Rs 150 (60%).',
        cue: 'What each sale leaves after its own variable costs, to cover fixed costs and profit.',
      },
      {
        id: 'cac',
        title: 'Customer acquisition cost (CAC)',
        kind: 'scenario',
        front: 'An app spends Rs 3 lakh on ads and promoters in a month and wins 200 paying customers. What is its CAC?',
        def: 'CAC = total sales and marketing spend ÷ new paying customers = 3,00,000 ÷ 200 = Rs 1,500 per customer.',
        eg: 'Promoter fees, Facebook ads and sign-up discounts all count in the spend.',
        cue: 'Marketing and sales spend divided by the number of new paying customers won.',
      },
      {
        id: 'ltv',
        title: 'Customer lifetime value (LTV)',
        kind: 'scenario',
        front: 'A subscription earns Rs 500 a month at a 60% gross margin, and customers stay 20 months on average. What is the LTV?',
        def: 'LTV = monthly revenue × gross margin × average lifetime = 500 × 0.6 × 20 = Rs 6,000 of gross profit per customer.',
        eg: 'A Kathmandu meal-kit or tuition subscription measured over a customer’s whole stay.',
        cue: 'The gross profit a customer brings over the whole time they stay.',
      },
      {
        id: 'ltv-cac',
        title: 'LTV : CAC ratio',
        kind: 'concept',
        front: 'With an LTV of Rs 6,000 and a CAC of Rs 1,500, is the business healthy? What ratio do investors look for?',
        def: 'LTV:CAC = 6,000 ÷ 1,500 = 4:1. A common rule of thumb is at least 3:1; below 1:1 every new customer loses money. Payback time on CAC matters too.',
        eg: 'At 4:1 the app can afford to keep spending on promoters, if cash lasts until customers pay back.',
        cue: 'Comparing what a customer is worth with what it cost to win them; about 3 to 1 is a common target.',
      },
      {
        id: 'burn',
        title: 'Burn rate',
        kind: 'concept',
        front: 'What is burn rate, and what is the difference between gross and net burn?',
        def: 'How fast a company spends its cash. Gross burn is total monthly spending; net burn is spending minus cash coming in from revenue.',
        eg: 'A startup spends Rs 4 lakh a month and collects Rs 1.5 lakh in sales: gross burn Rs 4 lakh, net burn Rs 2.5 lakh.',
        cue: 'How much cash a company loses each month after its revenue comes in.',
      },
      {
        id: 'runway',
        title: 'Runway',
        kind: 'scenario',
        front: 'A startup has Rs 30 lakh in the bank and a net burn of Rs 2.5 lakh a month. What is its runway, and when should it start raising money?',
        def: 'Runway = cash ÷ net burn = 30 ÷ 2.5 = 12 months. Fundraising often takes 6 months or more, so it should start well before the last few months.',
        eg: 'A Kathmandu startup starts investor meetings in month 5, not month 11.',
        cue: 'Cash in the bank divided by monthly net burn: the months left before money runs out.',
      },
      {
        id: 'jit',
        title: 'Just-in-time (JIT)',
        kind: 'concept',
        front: 'What is just-in-time production, and what risk does it carry in Nepal?',
        def: 'Producing and receiving materials only as they are needed, to cut inventory, waste and storage cost (from the Toyota Production System). It depends on reliable suppliers and transport, which strikes, border delays and monsoon landslides can disrupt.',
        eg: 'A bakery orders flour daily instead of monthly, but keeps a buffer stock before the monsoon and festival season.',
        cue: 'Materials arrive only as needed so almost no stock is held, which needs reliable supply.',
      },
      {
        id: 'bottleneck',
        title: 'Bottleneck (Theory of Constraints)',
        kind: 'scenario',
        front: 'A garment unit cuts 120 shirts an hour, stitches 60 and packs 150. What limits its output, and what does the Theory of Constraints say to do?',
        def: 'Stitching, at 60 an hour, is the bottleneck: the whole line can never produce more than 60. Goldratt’s Theory of Constraints: identify the constraint, exploit it, subordinate everything else to it, elevate it, then repeat.',
        eg: 'Add a stitching shift or machine before speeding up cutting, which would only pile up unfinished stock.',
        cue: 'The slowest step in a process limits the output of the whole line.',
      },
    ],
  },
];

/** The Comeback Lab key terms as a deck: the definition is the drill cue, the term is the answer. */
import mgt115Terms from '../data/comeback/mgt115-terms.json';
const termSlug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
DECKS.push({
  id: 'mgt115-terms',
  title: 'MGT 115 Key Terms',
  code: 'MGT 115 · Comeback Lab',
  icon: '🔤',
  blurb: 'Sixty key terms in simple English, with an example sentence for each.',
  courseHref: '/comeback/mgt115/terms/',
  egLabel: 'Example sentence',
  cards: (mgt115Terms as { term: string; def: string; example: string }[]).map((t) => ({
    id: termSlug(t.term),
    title: t.term,
    kind: 'concept' as const,
    front: `What does “${t.term}” mean?`,
    def: t.def,
    eg: t.example,
    cue: t.def,
  })),
});

/** Course page → deck, for the "Revise with CaseDeck" links. */
export const DECK_FOR_COURSE: Record<string, string> = {
  mba: 'entrepreneurship',
  bba: 'entrepreneurship',
  'courses/strategic-management': 'strategy',
  'courses/business-environment-nepal': 'environment',
  'courses/operations-management': 'operations',
};

export const deckById = (id: string) => DECKS.find((d) => d.id === id);
