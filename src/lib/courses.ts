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
  /** Set when the course has a multi-page online textbook (src/content/textbooks/<route slug>/). */
  textbook?: boolean;
  /** All PU course codes this page covers, e.g. "MGT 548 + MGT 549". */
  code: string;
  /** Short label for compact places (first programme). */
  programme: string;
  /** PU programmes the course applies to, shown as badges. */
  programmes: string[];
  title: string;
  short: string;
  blurb: string;
  flagship?: boolean;
}

export const COURSES: CourseLink[] = [
  {
    id: 'mba',
    slug: 'mba-mgt548',
    href: '/academics/courses/entrepreneurship-innovation-mba/',
    textbook: true,
    code: 'MGT 548 + MGT 549',
    programme: 'MBA',
    programmes: ['MBA', 'MBA-Finance', 'EMBA'],
    title: 'MBA Entrepreneurship & Innovation',
    short: 'MBA Entrepreneurship',
    blurb: 'Effectuation, innovation management and lean startup, then the MGT 549 Practicum: a live MVP sale and a jury pitch.',
    flagship: true,
  },
  {
    id: 'bba',
    slug: 'bba-mgt115',
    href: '/academics/courses/entrepreneurship-innovation-bba/',
    textbook: true,
    code: 'MGT 115',
    programme: 'BBA',
    programmes: ['BBA', 'BBA-Finance', 'BBA-TT', 'BCSIT'],
    title: 'BBA Entrepreneurship & Innovation',
    short: 'BBA Entrepreneurship',
    blurb: 'Design thinking, Lean Canvas, venture finance and AI-native startups under the 2025 syllabus.',
  },
  {
    id: 'courses/business-environment-nepal',
    slug: 'business-environment-nepal',
    href: '/academics/courses/business-environment-nepal/',
    code: 'MGT 120 / MGT 550',
    programme: 'BBA',
    programmes: ['BBA', 'MBA'],
    title: 'Business Environment of Nepal',
    short: 'Business Environment',
    blurb: 'Economic, political, regulatory, socio-cultural and global forces acting on Nepali business.',
  },
  {
    id: 'courses/strategic-management',
    slug: 'strategic-management',
    href: '/academics/courses/strategic-management/',
    code: 'MGT 119 / MGT 550',
    programme: 'BBA',
    programmes: ['BBA', 'MBA'],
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
    programmes: ['BBA'],
    title: 'Business & Society',
    short: 'Business & Society',
    blurb: 'Stakeholders, CSR, business ethics and corporate governance, with Nepali practice.',
  },
  {
    id: 'courses/society-and-politics',
    slug: 'society-and-politics',
    href: '/academics/courses/society-and-politics/',
    code: 'NBE 259',
    programme: 'BBA',
    programmes: ['BBA'],
    title: 'Society & Politics',
    short: 'Society & Politics',
    blurb: 'Nepal’s political and social institutions, federal governance, rights and inclusion.',
  },
  {
    id: 'courses/operations-management',
    slug: 'operations-management',
    href: '/academics/courses/operations-management/',
    code: 'MGT 116 / MGT 546',
    programme: 'BBA',
    programmes: ['BBA', 'MBA'],
    title: 'Operations Management',
    short: 'Operations Management',
    blurb: 'Productivity, design, quality, supply chains, inventory, scheduling and lean operations.',
  },
];

export const courseById = (id: string) => COURSES.find((c) => c.id === id);

/** The URL segment under /academics/courses/ for a course, e.g. "entrepreneurship-innovation-mba". */
export const routeSlug = (c: CourseLink) => c.href.replace(/\/$/, '').split('/').pop()!;
export const courseByRoute = (slug: string) => COURSES.find((c) => routeSlug(c) === slug);
