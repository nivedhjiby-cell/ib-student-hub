import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const lastChecked = z.coerce.date();
const officialLink = z.object({ label: z.string(), url: z.string() });

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './posts' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    lastChecked: lastChecked.optional(),
    category: z.string(),
    tags: z.array(z.string()).default([]),
    readTime: z.string(),
    featured: z.boolean().default(false),
    tldr: z.string().optional(),
  }),
});

const subjects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './content/subjects' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    slug: z.string(),
    group: z.string(),
    levels: z.string(),
    syllabusVersion: z.string(),
    lastChecked,
    updatedDate: lastChecked.optional(),
    officialLinks: z.array(officialLink),
    iaSlug: z.string().optional(),
    order: z.number().default(99),
  }),
});

const subjectIas = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './content/subject-ias' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    subjectSlug: z.string(),
    subjectTitle: z.string(),
    syllabusVersion: z.string(),
    lastChecked,
    updatedDate: lastChecked.optional(),
    formatLimit: z.string(),
    officialLinks: z.array(officialLink),
    order: z.number().default(99),
  }),
});

export const collections = { posts, subjects, subjectIas };
