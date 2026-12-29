/** Shared schema.org building blocks for JSON-LD (keep claims factual: only what the page shows). */
import { SITE } from './site';

export const ORIGIN = 'https://biz.premgaire.com.np';

export const personLd = () => ({
  '@type': 'Person',
  '@id': `${ORIGIN}/about/#prem`,
  name: SITE.founder.name,
  url: `${ORIGIN}/about/`,
  jobTitle: 'Lecturer',
  worksFor: { '@type': 'CollegeOrUniversity', name: 'Boston International College', address: 'Bharatpur, Chitwan, Nepal' },
  sameAs: ['https://premgaire.com.np/'],
});

export const orgLd = () => ({
  '@type': 'Organization',
  '@id': `${ORIGIN}/#org`,
  name: SITE.name,
  url: `${ORIGIN}/`,
  logo: `${ORIGIN}/icon-512.png`,
  founder: { '@id': `${ORIGIN}/about/#prem` },
});

export const ld = (data: Record<string, unknown>) => JSON.stringify({ '@context': 'https://schema.org', ...data });
