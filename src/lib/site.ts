export const SITE = {
  name: 'BizLab',
  tagline: 'Entrepreneurship, Innovation & Strategy',
  /** The tagline split for two balanced lines in the hero. */
  taglineLines: ['Entrepreneurship,', 'Innovation & Strategy'],
  url: 'https://biz.premgaire.com.np',
  description:
    'BizLab is a business education portal from Nepal: mini-cases, frameworks, calculators and teaching insights on entrepreneurship, innovation, strategy and the business environment.',
  adsenseClient: 'ca-pub-2456507055874040',
  /**
   * Weekly-update signup in the footer. Paste your form URL into formAction:
   *   Formspree  https://formspree.io/f/xxxxxxx                           (emailField 'email')
   *   Mailchimp  the embed form's action URL, …list-manage.com/subscribe/post?u=…&id=…  (emailField 'EMAIL')
   *   Beehiiv    https://embeds.beehiiv.com/…/subscribe or your publication's form action  (emailField 'email')
   * Left blank, the button opens the visitor's email app with a ready-made request instead.
   */
  newsletter: {
    formAction: '',
    emailField: 'email',
  },
  analytics: {
    /** GA4 property 565811237. The tag needs the stream's Measurement ID (G-…):
     *  GA4 → Admin → Data streams → Web → Measurement ID. Paste it here to switch GA4 on. */
    ga4PropertyId: '565811237',
    ga4MeasurementId: 'G-Q9W3W65RSK',
    /** Optional Cloudflare Web Analytics beacon token (dashboard → Analytics & Logs → Web Analytics). */
    cloudflareBeaconToken: '',
  },
  founder: {
    name: 'Prem Nath Gaire',
    shortName: 'Prem Gaire',
    role: 'Founder & Editor',
    bicRole: 'Assistant Director of BIC Startups (2019–2024)',
    affiliation: 'Lecturer, Boston International College · Bharatpur, Chitwan, Nepal',
    /** Short credential for bylines. BIC is affiliated with Pokhara University; he is BIC faculty. */
    credential: 'Lecturer, Boston International College (affiliated with Pokhara University)',
  },
  contact: {
    email: 'namaste@premgaire.com.np',
    website: 'https://premgaire.com.np',
    linkedin: 'https://www.linkedin.com/in/premgaire/',
    scholar: 'https://scholar.google.com/citations?user=7hlEDGgAAAAJ&hl=en',
    orcid: 'https://orcid.org/0009-0004-0075-8978',
    booking:
      'https://calendar.google.com/calendar/appointments/schedules/AcZssZ0hvY5laaGGDCFxpCiXZ5PCZAVKZrecy9daz5kYgS1cxyQucnqoONQH_Nt3cnHX0G1b9QLY6dh1',
    cv: 'https://premgaire.com.np/documents/Prem-Gaire-CV.pdf',
    bhm: 'https://bhm.premgaire.com.np',
  },
  nav: [
    { href: '/cases/', label: 'Cases' },
    { href: '/academics/', label: 'Courses' },
    { href: '/toolkit/', label: 'Toolkit' },
    { href: '/comeback/', label: 'Comeback Lab' },
    { href: '/insights/', label: 'Insights' },
    { href: '/impact/', label: 'Impact' },
    { href: '/about/', label: 'About' },
  ],
} as const;
