import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const cases = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/cases', generateId: ({ data }) => String(data.slug) }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    company: z.string(),
    industry: z.string(),
    region: z.string(),
    programs: z.array(z.string()),
    units: z.array(z.string()),
    businessModel: z.string(),
    difficulty: z.enum(['Introductory', 'Intermediate', 'Advanced']),
    frameworkLens: z.array(z.string()),
    summary: z.string(),
    dilemma: z.string(),
    takeaway: z.string(),
    discussionQuestions: z.array(z.string()),
    readTime: z.string(),
    sourceType: z.string(),
    // Editorial provenance: kept in the file, never rendered on the site.
    sourceFiles: z.array(z.string()).optional(),
    sourceLicence: z.string().optional(),
    factCheck: z.string().optional(),
    // Credits for adapted or licensed cases: rendered exactly as written.
    format: z.enum(['summary-pointer']).optional(),
    adaptedFrom: z.string().optional(),
    originalSource: z.string().optional(),
    originalUrl: z.url().optional(),
    // Site flags
    published: z.boolean().default(true),
    pendingCourtesyCheck: z.boolean().default(false),
  }),
});

const insights = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/insights' }),
  schema: z.object({
    title: z.string(),
    kind: z.enum(['article', 'video']),
    description: z.string(),
    date: z.coerce.date(),
    author: z.string().default('Prem Nath Gaire'),
    tags: z.array(z.string()).default([]),
    readTime: z.string().optional(),
    // Videos: a YouTube/Facebook/TikTok URL or an embeddable ID
    videoUrl: z.url().optional(),
    duration: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

const academics = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/academics' }),
  schema: z.object({
    title: z.string(),
    code: z.string(),
    program: z.enum(['BBA', 'MBA', 'Courses']),
    level: z.string(),
    description: z.string(),
    order: z.number().default(0),
    credit: z.string().optional(),
    hours: z.number().optional(),
    /** Where the outline comes from, shown under the outline. */
    syllabusSource: z.string().optional(),
    objectives: z.array(z.string()).default([]),
    units: z
      .array(
        z.object({
          title: z.string(),
          hours: z.number().optional(),
          note: z.string().optional(),
          objectives: z.array(z.string()).default([]),
          topics: z.array(z.string()).default([]),
          /** Published mini-case slugs to show inside this unit. */
          cases: z.array(z.string()).default([]),
        }),
      )
      .default([]),
    assessment: z.array(z.object({ component: z.string(), weight: z.string() })).default([]),
    readings: z.array(z.string()).default([]),
    relatedCases: z.array(z.string()).default([]),
    status: z.enum(['skeleton', 'complete']).default('skeleton'),
  }),
});

export const collections = { cases, insights, academics };
