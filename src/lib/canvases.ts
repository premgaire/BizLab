/**
 * Canvas definitions for /toolkit/canvas/. Each canvas is a CSS grid: `areas` uses one
 * short code per block (grid-template-areas), `cols`/`rows` size the tracks on wide screens
 * and in print. On narrow screens the blocks stack in the order listed.
 */
export interface CanvasBlock {
  key: string; // grid-area name and storage key
  title: string;
  hint: string;
  n?: number; // suggested fill order, shown as a small badge
  tone?: 'cobalt' | 'amber' | 'emerald' | 'navy';
  round?: string; // corners to round strongly (e.g. "tl bl") to suggest a circle
}

export interface CanvasDef {
  id: string;
  name: string;
  short: string;
  unit: string; // where it fits in the courses
  intro: string;
  cols: string;
  rows: string;
  areas: string[];
  blocks: CanvasBlock[];
  credit?: string;
}

export const CANVASES: CanvasDef[] = [
  {
    id: 'business-model-canvas',
    name: 'Business Model Canvas',
    short: 'Business Model',
    unit: 'MGT 115 Unit 3 · MBA Unit III',
    intro: 'Nine building blocks that describe how a venture creates, delivers and captures value. Start with customer segments and the value proposition, then work outwards.',
    cols: 'repeat(10, minmax(0, 1fr))',
    rows: '1fr 1fr 0.75fr',
    areas: ['kp kp ka ka vp vp cr cr cs cs', 'kp kp kr kr vp vp ch ch cs cs', 'co co co co co rs rs rs rs rs'],
    blocks: [
      { key: 'cs', n: 1, title: 'Customer segments', hint: 'For whom are we creating value? Who are our most important customers?', tone: 'amber' },
      { key: 'vp', n: 2, title: 'Value propositions', hint: 'What problem do we solve, and what value do we deliver to each segment?', tone: 'cobalt' },
      { key: 'ch', n: 3, title: 'Channels', hint: 'How do we reach, sell to and deliver to each segment?' },
      { key: 'cr', n: 4, title: 'Customer relationships', hint: 'How do we get, keep and grow customers? Personal, self-service, community?' },
      { key: 'rs', n: 5, title: 'Revenue streams', hint: 'For what value are customers willing to pay? How, and how much?', tone: 'emerald' },
      { key: 'kr', n: 6, title: 'Key resources', hint: 'Physical, intellectual, human and financial assets the model needs.' },
      { key: 'ka', n: 7, title: 'Key activities', hint: 'The most important things we must do to make the model work.' },
      { key: 'kp', n: 8, title: 'Key partners', hint: 'Suppliers, alliances and partners. Which activities or resources do they provide?' },
      { key: 'co', n: 9, title: 'Cost structure', hint: 'The most important costs. Which resources and activities are most expensive?', tone: 'navy' },
    ],
    credit: 'Business Model Canvas by Strategyzer AG (strategyzer.com), CC BY-SA 3.0.',
  },
  {
    id: 'lean-canvas',
    name: 'Lean Canvas',
    short: 'Lean',
    unit: 'MGT 115 Unit 3 (Lean Canvas workshop)',
    intro: 'A one-page plan for an early-stage startup that puts problems, risks and evidence first. Fill it in the numbered order and mark every guess you still need to test.',
    cols: 'repeat(10, minmax(0, 1fr))',
    rows: '1fr 1fr 0.75fr',
    areas: ['pr pr so so uv uv ua ua cs cs', 'pr pr km km uv uv ch ch cs cs', 'co co co co co rs rs rs rs rs'],
    blocks: [
      { key: 'pr', n: 1, title: 'Problem', hint: 'Top 1 to 3 problems. Existing alternatives: how are they solved today?', tone: 'amber' },
      { key: 'cs', n: 2, title: 'Customer segments', hint: 'Target customers and users. Early adopters: who feels the problem most?', tone: 'amber' },
      { key: 'uv', n: 3, title: 'Unique value proposition', hint: 'A single, clear message that says why you are different and worth attention. High-level concept: "X for Y".', tone: 'cobalt' },
      { key: 'so', n: 4, title: 'Solution', hint: 'Top 3 features that solve the problems.' },
      { key: 'ch', n: 5, title: 'Channels', hint: 'Path to customers: free and paid, inbound and outbound.' },
      { key: 'rs', n: 6, title: 'Revenue streams', hint: 'Revenue model, price, lifetime value, gross margin.', tone: 'emerald' },
      { key: 'co', n: 7, title: 'Cost structure', hint: 'Customer acquisition cost, distribution, hosting, people, other fixed and variable costs.', tone: 'navy' },
      { key: 'km', n: 8, title: 'Key metrics', hint: 'The few numbers that tell you how the business is doing (e.g. sign-ups, repeat orders).' },
      { key: 'ua', n: 9, title: 'Unfair advantage', hint: 'Something that cannot easily be copied or bought.' },
    ],
    credit: 'Lean Canvas adapted from Ash Maurya (leanstack.com), CC BY-SA 3.0.',
  },
  {
    id: 'value-proposition-canvas',
    name: 'Value Proposition Canvas',
    short: 'Value Proposition',
    unit: 'MGT 115 Unit 2 · MBA Unit II',
    intro: 'Map the customer first (the circle on the right), then design the value map (the square on the left) so that each pain reliever and gain creator answers a real pain or gain.',
    cols: '1.1fr 1fr 0.12fr 1fr 1.1fr',
    rows: '1fr 1fr',
    areas: ['ps gc . ga jo', 'ps pr . pa jo'],
    blocks: [
      { key: 'jo', n: 1, title: 'Customer jobs', hint: 'Functional, social and emotional jobs the customer is trying to get done.', tone: 'amber', round: 'tr br' },
      { key: 'pa', n: 2, title: 'Pains', hint: 'Bad outcomes, risks and obstacles before, during and after the job.', tone: 'amber', round: 'bl' },
      { key: 'ga', n: 3, title: 'Gains', hint: 'Outcomes and benefits the customer wants, expects or would be delighted by.', tone: 'amber', round: 'tl' },
      { key: 'ps', n: 4, title: 'Products & services', hint: 'What you offer: the product, service or bundle the value proposition is built on.', tone: 'cobalt' },
      { key: 'pr', n: 5, title: 'Pain relievers', hint: 'How your offer removes or reduces specific pains.', tone: 'cobalt' },
      { key: 'gc', n: 6, title: 'Gain creators', hint: 'How your offer creates the gains the customer wants.', tone: 'cobalt' },
    ],
    credit: 'Value Proposition Canvas by Strategyzer AG (strategyzer.com), CC BY-SA 3.0.',
  },
  {
    id: 'empathy-map',
    name: 'Empathy Map',
    short: 'Empathy Map',
    unit: 'MGT 115 Unit 2 (Design thinking: empathise)',
    intro: 'Capture what you learned from interviews and observation. Write what you actually heard and saw, not what you assume.',
    cols: '1fr 1fr',
    rows: '0.45fr 1fr 1fr 0.8fr',
    areas: ['us us', 'sa th', 'do fe', 'pa ga'],
    blocks: [
      { key: 'us', title: 'Who are we empathising with?', hint: 'The person, their situation, and the job they need to get done.', tone: 'navy' },
      { key: 'sa', title: 'Says', hint: 'Direct quotes from interviews.' },
      { key: 'th', title: 'Thinks', hint: 'What occupies their mind but they may not say out loud.' },
      { key: 'do', title: 'Does', hint: 'Actions and behaviours you observed.' },
      { key: 'fe', title: 'Feels', hint: 'Emotions: worries, frustrations, excitement.' },
      { key: 'pa', title: 'Pains', hint: 'Fears, frustrations and obstacles.', tone: 'amber' },
      { key: 'ga', title: 'Gains', hint: 'Wants, needs and measures of success.', tone: 'emerald' },
    ],
    credit: 'Empathy map after Dave Gray (XPLANE), as used in design thinking practice.',
  },
  {
    id: 'customer-persona',
    name: 'Customer Persona',
    short: 'Persona',
    unit: 'MGT 115 Unit 2 · BBA marketing projects',
    intro: 'A realistic profile of one typical customer, built from interviews. Give the persona a name and keep it specific to Nepal and your market.',
    cols: '1fr 1fr 1fr',
    rows: '1fr 1fr 0.8fr',
    areas: ['pf go fr', 'bg be jo', 'qu ch ch'],
    blocks: [
      { key: 'pf', title: 'Profile', hint: 'Name, age, occupation, location, income band, family.', tone: 'navy' },
      { key: 'bg', title: 'Background & lifestyle', hint: 'Education, daily routine, interests, values.' },
      { key: 'go', title: 'Goals & motivations', hint: 'What they want to achieve, and why.', tone: 'emerald' },
      { key: 'fr', title: 'Frustrations & pain points', hint: 'What gets in their way today.', tone: 'amber' },
      { key: 'be', title: 'Buying behaviour', hint: 'How they discover, compare, decide and pay (cash, eSewa, Khalti, credit).' },
      { key: 'jo', title: 'Jobs to be done & how we help', hint: 'The job they hire a product for, and what our offer does for them.', tone: 'cobalt' },
      { key: 'qu', title: 'In their words', hint: 'A real or typical quote that sums up their need.' },
      { key: 'ch', title: 'Channels & influences', hint: 'Social media, shops, friends, family, influencers they trust.' },
    ],
  },
  {
    id: 'brand-canvas',
    name: 'Brand Canvas',
    short: 'Brand',
    unit: 'MGT 115 Unit 5 (startup marketing) · MBA',
    intro: 'Define what your brand stands for before you design a logo or post on social media. Start with purpose and audience; the visual identity comes last.',
    cols: 'repeat(4, minmax(0, 1fr))',
    rows: '1fr 1fr 1fr 0.8fr',
    areas: ['pu vi mi va', 'au in cp po', 'pm pe vo st', 'id id tp tp'],
    blocks: [
      { key: 'pu', n: 1, title: 'Purpose (why)', hint: 'Why does the brand exist beyond making money?', tone: 'cobalt' },
      { key: 'vi', n: 2, title: 'Vision', hint: 'The future you want to help create.' },
      { key: 'mi', n: 3, title: 'Mission', hint: 'What you do every day to move towards the vision.' },
      { key: 'va', n: 4, title: 'Values', hint: 'Three to five principles that guide decisions.' },
      { key: 'au', n: 5, title: 'Target audience', hint: 'Who the brand is for (link to your persona).', tone: 'amber' },
      { key: 'in', n: 6, title: 'Customer insight', hint: 'A truth about the audience the brand responds to.', tone: 'amber' },
      { key: 'cp', n: 7, title: 'Competitors & alternatives', hint: 'Who else they choose, and how those brands are seen.' },
      { key: 'po', n: 8, title: 'Positioning', hint: 'For [audience] who [need], [brand] is the [category] that [benefit], because [reason to believe].', tone: 'cobalt' },
      { key: 'pm', n: 9, title: 'Brand promise', hint: 'The experience customers can always count on.' },
      { key: 'pe', n: 10, title: 'Personality', hint: 'If the brand were a person: three to five adjectives.' },
      { key: 'vo', n: 11, title: 'Voice & tone', hint: 'How it speaks: formal or friendly, Nepali, English or both.' },
      { key: 'st', n: 12, title: 'Brand story', hint: 'The founding story or customer story in a few lines.' },
      { key: 'id', n: 13, title: 'Visual identity', hint: 'Name, logo idea, colours, typefaces, imagery style.', tone: 'navy' },
      { key: 'tp', n: 14, title: 'Touchpoints', hint: 'Where people meet the brand: packaging, shop, app, social media, staff.', tone: 'navy' },
    ],
  },
  {
    id: 'social-impact-canvas',
    name: 'Social Impact Canvas',
    short: 'Social Impact',
    unit: 'MGT 115 Unit 5 (Triple Bottom Line) · MBA supplement',
    intro: 'For social ventures that must balance people, planet and profit. Separate the beneficiaries you serve from the customers who pay, and show how surplus returns to the mission.',
    cols: 'repeat(3, minmax(0, 1fr))',
    rows: '1fr 1fr 1fr 0.8fr',
    areas: ['pb mi be', 'so vp cu', 'kr ch im', 'co rs su'],
    blocks: [
      { key: 'pb', n: 1, title: 'Social or environmental problem', hint: 'What problem, for whom, and how big is it?', tone: 'amber' },
      { key: 'mi', n: 2, title: 'Mission', hint: 'The change you exist to make.', tone: 'cobalt' },
      { key: 'be', n: 3, title: 'Beneficiaries', hint: 'Who benefits from the impact (they may not pay).', tone: 'amber' },
      { key: 'so', n: 4, title: 'Intervention / solution', hint: 'What you do or offer to create the change.' },
      { key: 'vp', n: 5, title: 'Value proposition', hint: 'Impact value for beneficiaries and customer value for those who pay.', tone: 'cobalt' },
      { key: 'cu', n: 6, title: 'Paying customers', hint: 'Who pays: buyers, donors, government, CSR partners.' },
      { key: 'kr', n: 7, title: 'Key resources & partners', hint: 'People, skills, partners and assets you rely on.' },
      { key: 'ch', n: 8, title: 'Channels', hint: 'How you reach beneficiaries and customers.' },
      { key: 'im', n: 9, title: 'Impact measures (People, Planet)', hint: 'Indicators you will track, e.g. jobs created, waste diverted.', tone: 'emerald' },
      { key: 'co', n: 10, title: 'Cost structure', hint: 'Main costs, including the cost of delivering impact.', tone: 'navy' },
      { key: 'rs', n: 11, title: 'Revenue model (Profit)', hint: 'Sales, fees, grants, cross-subsidy.', tone: 'emerald' },
      { key: 'su', n: 12, title: 'Surplus use', hint: 'How profit is reinvested in the mission.', tone: 'navy' },
    ],
  },
  {
    id: 'experiment-card',
    name: 'Experiment Card',
    short: 'Experiment',
    unit: 'MGT 115 Unit 3 (MVP and Build-Measure-Learn)',
    intro: 'Design one small test of your riskiest assumption before you build. Write the success criterion before you run the test, then record what happened and decide.',
    cols: '1fr 1fr',
    rows: '0.8fr 1fr 1fr 0.7fr',
    areas: ['hy hy', 'te me', 'cr re', 'dc dc'],
    blocks: [
      { key: 'hy', n: 1, title: 'We believe that…', hint: 'The riskiest assumption, written as a testable hypothesis. Is it about desirability, feasibility or viability?', tone: 'cobalt' },
      { key: 'te', n: 2, title: 'To verify that, we will…', hint: 'The test: MVP type (concierge, Wizard of Oz, smoke test), sample, duration and cost.' },
      { key: 'me', n: 3, title: 'And measure…', hint: 'The one metric that will show whether the hypothesis holds.' },
      { key: 'cr', n: 4, title: 'We are right if…', hint: 'The success criterion, set in advance (e.g. 20 of 100 visitors pre-order).', tone: 'amber' },
      { key: 're', n: 5, title: 'We observed and learned…', hint: 'The actual result, and what surprised you.', tone: 'emerald' },
      { key: 'dc', n: 6, title: 'Decision and next step', hint: 'Persevere, pivot or stop, and the next experiment.', tone: 'navy' },
    ],
  },
];
