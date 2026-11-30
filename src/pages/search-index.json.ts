import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { withBase } from '../utils/site';

export const prerender = true;

export const GET: APIRoute = async () => {
  const [posts, subjects, ias] = await Promise.all([
    getCollection('posts'),
    getCollection('subjects'),
    getCollection('subjectIas'),
  ]);

  const items = [
    ...posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      url: withBase(`/posts/${post.id}`),
      type: 'Guide',
      section: post.data.category,
    })),
    ...subjects.map((subject) => ({
      title: subject.data.title,
      description: subject.data.description,
      url: withBase(`/subjects/${subject.id}`),
      type: 'Subject',
      section: subject.data.group,
    })),
    ...ias.map((guide) => ({
      title: guide.data.title,
      description: guide.data.description,
      url: withBase(`/subjects/${guide.data.subjectSlug}/ia`),
      type: 'IA guide',
      section: guide.data.subjectTitle,
    })),
  ];

  return new Response(JSON.stringify(items), {
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
};
