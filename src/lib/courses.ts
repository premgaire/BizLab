/**
 * The seven courses, in display order (MBA flagship first). Drives the header
 * dropdown, the homepage course grid, the academics index and the chatbot context.
 * `id` is the entry id in the `academics` collection; `slug` names the
 * public/downloads/<slug>/ folder.
 */
export interface CourseLink {
  id: string;
  slug: string;
  href: string;
  code: string;
  programme: string;
  title: string;
  short: string;
  blurb: string;
  flagship?: boolean;
}

export const COURSES: CourseLink[] = [
  {
    id: 'mba',
    slug: 'mba-mgt-548',
    href: '/academics/mba/',
    code: 'MGT 548',
    programme: 'MBA',
    title: 'MBA Entrepreneurship & Innovation',
    short: 'MBA Entrepreneurship',
    blurb: 'Effectuation, innovation management and lean startup, ending in a live MVP sale and a jury pitch.',
    flagship: true,
  },
  {
    id: 'bba',
    slug: 'bba-mgt-115',
    href: '/academics/bba/',
    code: 'MGT 115',
    programme: 'BBA',
    title: 'BBA Entrepreneurship & Innovation',
    short: 'BBA Entrepreneurship',
    blurb: 'Design thinking, Lean Canvas, venture finance and AI-native startups under the 2025 syllabus.',
  },
  {
    id: 'courses/business-environment-nepal',
    slug: 'business-environment-nepal',
    href: '/academics/courses/business-environment-nepal/',
    code: 'MGT 411',
    programme: 'BBA',
    title: 'Business Environment of Nepal',
    short: 'Business Environment',
    blurb: 'Economic, political, regulatory, socio-cultural and global forces acting on Nepali business.',
  },
  {
    id: 'courses/strategic-management',
    slug: 'strategic-management',
    href: '/academics/courses/strategic-management/',
    code: 'MGT 412',
    programme: 'BBA',
    title: 'Strategic Management',
    short: 'Strategic Management',
    blurb: 'Direction, environment analysis, strategic choice, implementation and control.',
  },
  {
    id: 'courses/business-and-society',
    slug: 'business-and-society',
    href: '/academics/courses/business-and-society/',
    code: 'MGT 113',
    programme: 'BBA',
    title: 'Business & Society',
    short: 'Business & Society',
    blurb: 'Stakeholders, CSR, business ethics and corporate governance, with Nepali practice.',
  },
  {
    id: 'courses/society-and-politics',
    slug: 'society-and-politics',
    href: '/academics/courses/society-and-politics/',
    code: 'NBE 391',
    programme: 'BBA',
    title: 'Society & Politics',
    short: 'Society & Politics',
    blurb: 'Nepal’s political and social institutions, federal governance, rights and inclusion.',
  },
  {
    id: 'courses/operations-management',
    slug: 'operations-management',
    href: '/academics/courses/operations-management/',
    code: 'MGT 311',
    programme: 'BBA',
    title: 'Operations Management',
    short: 'Operations Management',
    blurb: 'Productivity, design, quality, supply chains, inventory, scheduling and lean operations.',
  },
];

export const courseById = (id: string) => COURSES.find((c) => c.id === id);
