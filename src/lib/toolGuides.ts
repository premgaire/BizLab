/**
 * Editorial guides shown below each flagship tool (ToolGuide.astro): what the tool is for, how to read
 * the result, a Nepali example drawn from BizLab's published cases, and three FAQs.
 * Plain strings only; <a> links are written as [text](href) and rendered by ToolGuide.
 */
export interface Guide {
  title: string;
  sections: { h: string; p: string[] }[];
  faqs: { q: string; a: string }[];
}

export const GUIDES: Record<string, Guide> = {
  simlab: {
    title: 'About SimLab Classic: learning strategy by running a venture',
    sections: [
      {
        h: 'What problem SimLab solves',
        p: [
          'Most students meet pricing, marketing and cash flow as separate chapters. In a real business they collide every month. Cut the price and you win customers but squeeze margin. Spend more on marketing and sales grow, but cash runs down before the customers pay back their cost. Invest in quality and customers trust you more, but fixed costs rise. SimLab puts these trade-offs in one place so you can feel them, quarter by quarter, rather than memorise them.',
          'You choose one of three ventures: a 30-seat specialty café at Lakeside in Pokhara, a direct-to-consumer brand selling Nepali-made bags online, or a billing and VAT software company selling to SMEs in Kathmandu. For six quarters you set three levers: price (budget, market or premium), monthly marketing spend, and operations (lean, balanced or high quality). Each quarter also brings an event drawn from Nepal\'s business environment, such as a Dashain–Tihar surge, a transport strike, a fuel price spike or a viral TikTok review.',
        ],
      },
      {
        h: 'How to read your scorecard',
        p: [
          'At the end you get one of four grades. Unicorn-Ready means a high valuation, strong customer trust and at least a year of runway. Sustainable means the business pays its way or has a long runway, with trust intact. Surviving means you are still open but fragile. Cash Crunch means cash ran out or is about to. The grade matters less than the story behind it. Look at the quarter-by-quarter table: where did profit turn negative, what happened to trust after you cut quality, and how many months of runway did each marketing push cost?',
          'The key lesson printed on your scorecard is chosen from your actual decisions. Read it, then play again changing only one lever, so you can see its effect on its own. This is the habit strategists call testing one assumption at a time.',
        ],
      },
      {
        h: 'A Nepali example',
        p: [
          'BizLab\'s [Tootle case](/cases/tootle-ride-sharing/) shows the same dynamics outside a game. Nepal\'s first two-wheeler ride-sharing app grew fast and became a household name in Kathmandu. A 1993 transport law was the visible threat, but the case concludes that capital, competition and unit economics decided the outcome once a better-funded rival arrived. In SimLab terms, growth bought with heavy marketing and low prices only works if the cash lasts long enough for each customer to become profitable. Play the D2C or SaaS venture with an aggressive marketing budget and watch your runway, and the Tootle story will make more sense.',
          'Teachers can give a whole class the same game code. Every student then faces the same six events, so results can be compared fairly in a debrief.',
        ],
      },
    ],
    faqs: [
      { q: 'Is the simulation based on real data?', a: 'The ventures, prices and events are realistic for Nepal, but the outcomes come from a simplified teaching model. Use SimLab to understand trade-offs, not to forecast a real business. See the [Disclaimer](/disclaimer/).' },
      { q: 'Why did I get Cash Crunch even though sales were growing?', a: 'Growth costs cash before it earns it. Marketing, stock and staff are paid now, while revenue arrives later. If spending outruns income for too long, the business runs out of money even with rising sales.' },
      { q: 'How can I use SimLab in an assignment?', a: 'Print or save the summary page as a PDF. Then explain one decision you would change and why, using course concepts such as price elasticity, break-even or customer lifetime value.' },
    ],
  },

  'sme-meter': {
    title: 'About the SME-Meter: a quick health check for small businesses',
    sections: [
      {
        h: 'What problem the SME-Meter solves',
        p: [
          'Most small businesses in Nepal, from kirana shops and cafés to clinics and student startups, are run by owners who are busy every hour of the day. Problems such as unrecorded credit sales, dependence on one supplier or a missing PAN and VAT routine build up quietly until they become a crisis. Formal diagnostics are written for large companies and use jargon most owners never need. The SME-Meter asks twelve plain questions across four pillars: cash flow and finance, sales and customers, operations and team, and digital and compliance. In about three minutes you get a health score out of 100 and a short action plan.',
        ],
      },
      {
        h: 'How to interpret your score',
        p: [
          'The overall score places the business in one of four bands: Strong (80 and above), Growing (60 to 79), Needs Attention (40 to 59) and At Risk (below 40). Pay attention to the pillar bars as well as the total. A business can average 70 and still be fragile if one pillar is very weak, so the tool caps the status at Needs Attention when any pillar falls below 30. A café with loyal customers but no cash records can collapse in one bad month, however busy it looks.',
          'The action plan lists the most urgent fixes first. Treat it as a to-do list for the next 30 days, not a verdict. Print it, put it on the wall, set a review date and take the check again. Comparing two scores a month apart is more useful than any single result.',
          'If you are a student doing the check for someone else\'s business, be careful with honesty and tact. Owners may be proud of what they have built. Frame weak pillars as the next step for growth rather than as failures, and share the action plan as suggestions.',
        ],
      },
      {
        h: 'A Nepali example',
        p: [
          'BizLab\'s [Hamro Bhandari case](/cases/hamro-bhandari-restaurant-naudanda/) describes a highway restaurant on the Pokhara–Baglung road, famous for its goat-curry thali, that earns over a crore a year. Its sales and customer pillar would score very high. Yet the owner refuses to hire staff, clean up or expand, so operations, team depth and hygiene expectations are the weak spots. The case asks whether not growing is a sound choice or a risk waiting to happen. The SME-Meter makes that kind of imbalance visible in numbers, so an owner can decide deliberately instead of by habit.',
          'Students can use the tool with a family business or a local shop during a field visit. Interview the owner, answer the questions together, then discuss the action plan. It turns a classroom framework into a real conversation.',
        ],
      },
    ],
    faqs: [
      { q: 'Is my business data stored or shared?', a: 'No. Your answers are scored in your browser and saved only on your own device so you can return to them. Nothing is sent to BizLab.' },
      { q: 'Can a startup with no sales yet use it?', a: 'Yes, but answer honestly about what is in place today. Low scores in sales are normal at that stage. Use the cash and compliance questions to set up good habits early.' },
      { q: 'Does a high score mean a bank will lend to me?', a: 'No. The SME-Meter is an educational self-assessment, not a credit rating. Banks and investors look at audited figures, collateral and repayment history. See the [Disclaimer](/disclaimer/).' },
    ],
  },

  ideabank: {
    title: 'About IdeaBank: starting from problems, not products',
    sections: [
      {
        h: 'What problem IdeaBank solves',
        p: [
          'Ask a class for startup ideas and the same few arrive every year: a café, a clothing brand, a food-delivery app. The issue is not a lack of creativity. Most people start from a product they would enjoy running rather than a problem someone would pay to have solved. IdeaBank turns this around. Each card describes a real pain point in Nepal: who feels it, why it happens, how a business could earn money by solving it, and roughly how much capital it would take to start.',
          'You can filter by sector (logistics, agri-supply chains, tourism, fintech and SME compliance, health and elder care, edtech, and circular economy), by capital needed, by difficulty and by business model. Cards marked Gap-filler highlight scalable technology and B2B models that have been rare among past student ideas.',
        ],
      },
      {
        h: 'How to use a card',
        p: [
          'Treat each card as a hypothesis, not a business plan. Start with the "who feels the pain" line and go and talk to five of those people this week. Ask how they handle the problem today, what it costs them and what they have already tried. If nobody cares enough to change their behaviour, move on. That is a cheap and valuable result. If they do, use the "ideas to explore" angles to sketch a first version you could test in a fortnight, then fill in a [Lean Canvas](/toolkit/canvas/#lean-canvas).',
          'The capital ranges are rough teaching estimates in Nepali rupees to help you choose a realistic starting point. A low-capital idea you can test with a phone and a spreadsheet is usually a better first venture than a high-capital one that needs investors before you learn anything.',
        ],
      },
      {
        h: 'A Nepali example',
        p: [
          'Logistics shows why problem-first thinking matters. Trucks carry goods up from the Terai and often return half empty, while hill traders struggle to find affordable transport for the trip down. BizLab\'s [Upaya City Cargo case](/cases/upaya-city-cargo/) follows a Kathmandu startup that built a ride-hailing-style app for small trucks, promising fair prices for shippers and more trips for drivers. The case shows that a clear pain point attracts customers and investors, but the business survives only if the take-rate, trip density and retention add up. That is exactly the next set of questions every IdeaBank card should lead you to.',
        ],
      },
      {
        h: 'Choosing between ideas',
        p: [
          'If several cards interest you, compare them on three questions. Do you have access to the customers, through family, your town or your course? Can you test the idea within a month for less than the cost of a semester\'s books? And would you still care about the problem after a year of working on it? An honest "yes" to all three is a better signal than a big market or a fashionable sector.',
        ],
      },
    ],
    faqs: [
      { q: 'Can I use an IdeaBank idea for my project or startup?', a: 'Yes. The problems are shared so that students and founders can work on them. The value comes from your own research and execution, so validate the problem with real customers first.' },
      { q: 'Where do the problems come from?', a: 'They are written from everyday, publicly visible experience of doing business in Nepal, and linked to BizLab cases where one exists. Nothing comes from student work, and no figures are claimed that would need a source.' },
      { q: 'Does IdeaBank recommend investing in these ideas?', a: 'No. Inclusion is not investment advice, and the capital ranges are approximate. See the [Disclaimer](/disclaimer/).' },
    ],
  },

  pitchready: {
    title: 'About PitchReady: practise the questions investors will ask',
    sections: [
      {
        h: 'What problem PitchReady solves',
        p: [
          'Student and first-time founders usually get pitch feedback once: on the day of the competition, from judges who have five minutes. By then it is too late to fix a vague problem statement or a missing revenue model. PitchReady gives you a rehearsal partner beforehand. You write your pitch in five short sections (the one-liner, the problem, the solution and how it differs, the target market, and the revenue model with unit economics) and get investor-style feedback in seconds.',
          'The report gives an overall readiness score, four sub-scores, two strengths, two red flags and the three toughest questions an investor would probably ask. The sub-scores are Clarity (could a stranger repeat it after one read?), Market Pain (is the problem urgent, frequent and costly for a named customer?), Moat (why can\'t a competitor copy it in six months?) and Unit Economics (are price, margin, customer acquisition cost, lifetime value and payback stated and plausible?).',
        ],
      },
      {
        h: 'How to interpret your result',
        p: [
          'Scores of 80 and above are labelled Investor-ready, 65 to 79 Nearly ready, 45 to 64 Needs work and below 45 Early draft. Do not chase the number. The most useful part is the three tough questions. Write a two-sentence answer to each, then fold those answers back into the pitch and run it again. Most pitches improve fastest on Unit Economics, because first drafts rarely say what a customer pays, what it costs to win one and how long it takes to earn that cost back.',
          'If the AI service is busy, PitchReady uses a built-in rule-based reviewer instead, and the report tells you which one produced your feedback.',
        ],
      },
      {
        h: 'A Nepali example',
        p: [
          'BizLab\'s [Our Account case](/cases/our-account-sme-accounting-software/) follows a four-person team in Bharatpur planning an all-in-one accounting product for local SMEs. Their plan is strong on team and features but blank on numbers, with seventeen features aimed at every kind of SME. Put that pitch into PitchReady and you would expect a decent Clarity score, weak Unit Economics and a red flag about focus. The tough questions would push the team to the case\'s lesson: one painful job for one segment, with real numbers, beats a long feature list.',
        ],
      },
      {
        h: 'Getting the most from each run',
        p: [
          'Change one section at a time between runs, so you can see which edit moved the score. Replace adjectives with evidence: "shop owners lose about two hours a week reconciling cash-on-delivery payments" is stronger than "a huge problem". For the market section, count from the bottom up (how many customers you can actually reach in your first city, multiplied by what each would pay) rather than quoting the size of a whole industry. Investors trust a small, well-counted number more than a large, borrowed one.',
        ],
      },
    ],
    faqs: [
      { q: 'Is my pitch kept private?', a: 'Your pitch is sent to BizLab\'s server and to the Google Gemini API only to generate the feedback. It is not stored or logged by BizLab, and the draft stays saved in your own browser. Avoid confidential details you would not put in a public deck.' },
      { q: 'Will a high score get me funded?', a: 'No tool can promise that. Investors also judge the team, traction, timing and fit with their portfolio. Use PitchReady to prepare, not to predict.' },
      { q: 'Can I use the report in an assignment?', a: 'Yes. Print or save it as a PDF, then show how you revised the pitch in response to the red flags and questions.' },
    ],
  },

  casedeck: {
    title: 'About CaseDeck: revision that sticks',
    sections: [
      {
        h: 'What problem CaseDeck solves',
        p: [
          'Rereading notes the night before an exam feels productive but rarely sticks. Learning research consistently finds that two habits work better: active recall (testing yourself before looking at the answer) and spaced practice (coming back to the same ideas over several days). CaseDeck builds both into five-minute sessions. Each flashcard has a concept on the front, and on the back a crisp definition and an example, usually from a Nepali business. You mark each card Got it or Review again, and your progress is saved on your device.',
          'There are decks for Entrepreneurship and Innovation (MGT 115 and MGT 548), Strategic Management, the Business Environment and Nepal context, and Operations and Unit Economics, plus a MGT 115 key terms deck from the Comeback Lab.',
        ],
      },
      {
        h: 'How to use flashcards and drills well',
        p: [
          'Say the answer out loud, or write it, before you flip the card. Be strict with yourself: if you were vague, mark it Review again. Short daily sessions beat one long one. Ten cards a day for a week will do more than seventy cards in one evening.',
          'The 5-question drill turns the same concepts into short situations, and you pick which concept each one describes. That is closer to how exam questions and real decisions work: you are rarely asked for a definition on its own, but often asked to recognise the concept in a scenario. Missed questions go back into your review pile automatically. A score of 3 out of 5 is a useful signal of what to revise next, not a judgement.',
        ],
      },
      {
        h: 'A Nepali example',
        p: [
          'Take first-mover advantage. You could memorise a textbook definition, or remember [Tiger Tops](/cases/tiger-tops-first-mover-chitwan/), which opened one of South Asia\'s first jungle lodges in Chitwan in 1964 and created a new tourism product for Nepal. The case adds the twist examiners like: followers soon exploited the market it created, and lasting advantage came from repositioning, not just from arriving first. Or take innovation through business-model change: [eSewa](/cases/esewa-f1soft-biswas-dhakal/) became Nepal\'s first payment wallet after its founders iterated through business models that did not work. Linking each concept to a Nepali story makes it easier to recall in the exam hall and much more useful afterwards.',
        ],
      },
      {
        h: 'Turning recall into exam answers',
        p: [
          'Remembering a concept is the first step. Pokhara University exam questions then ask you to explain it, apply it or compare it. After a drill, pick one card you got right and write three sentences: what it means, a Nepali example, and why it matters for a manager or founder. That small habit bridges the gap between flashcards and a full answer. For guided practice with short and long exam answers, use the [14-day Comeback Lab](/comeback/), which links back to the same decks.',
        ],
      },
    ],
    faqs: [
      { q: 'Do I need an account to save progress?', a: 'No. Progress is saved in your browser on this device. If you clear your browser data or switch devices, it starts fresh.' },
      { q: 'Which deck should I start with?', a: 'Start with the deck for the course you are taking this semester, then use the drill across all decks before exams to mix the concepts up.' },
      { q: 'Are the examples exam answers?', a: 'They are short illustrations to help you remember. In an exam, explain the concept in your own words and develop the example with your own reasoning.' },
    ],
  },

  comeback: {
    title: 'How the 14-day Comeback Plan works',
    sections: [
      {
        h: 'Why short daily practice works',
        p: [
          'Good exam answers are a skill, and skills grow with steady practice rather than last-minute cramming. The Comeback Plan gives you about 45 minutes a day for two weeks. Each day has a clear goal, a few steps, links to the right textbook pages and one writing task. The plan moves in stages: key terms into full sentences (Days 1–3), paragraphs using the PEEL structure (Days 4–6), short and long exam answers (Days 7–10), turning a published Nepali case into an answer (Days 11–12), and rewriting your hardest questions (Days 13–14).',
          'The Answer Builder breaks each answer into boxes, such as definition, feature and closing sentence for a short answer, or introduction, four to six headed points, a Nepali example and a conclusion for a long one. Sentence starters help when you are stuck, and friendly tips point out missing full stops, very long sentences and answers without an example. On exam-answer days you write your own attempt first, then compare a weak and a strong model answer.',
        ],
      },
      {
        h: 'Write it by hand too',
        p: [
          'The end-term exam is handwritten, so the plan asks you to copy each final answer into your notebook. Typing helps you organise ideas; handwriting builds the speed and stamina you need on the day. If your teacher asks for it, use the email helper on each day page to send photos of your handwritten pages.',
        ],
      },
    ],
    faqs: [
      { q: 'What if I miss a day?', a: 'That is okay. Start again with the next day you have not finished. Your progress is saved on your device and the plan waits for you.' },
      { q: 'Is my writing sent anywhere?', a: 'Drafts stay in your browser. Only if you press "Get feedback" are the question and your answer sent to the AI coach, which suggests improvements without writing the answer for you.' },
      { q: 'Does the plan follow the Pokhara University syllabus?', a: 'Yes. Topics and question types follow the MGT 115 course outline, but always check your own teacher\'s instructions and official exam notices.' },
    ],
  },
};
