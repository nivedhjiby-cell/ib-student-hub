import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';
import { withBase } from '../utils/site';

export const prerender = true;

export async function GET(context: APIContext) {
  const posts = await getCollection('posts');
  const sorted = posts.sort((a, b) => (a.data.pubDate > b.data.pubDate ? -1 : 1));

  return rss({
    title: 'IB Blueprint guides',
    description: 'Plain-language guides for IB Diploma students. No hype, no jargon.',
    site: context.site ?? 'https://nivedhjiby-cell.github.io',
    items: sorted.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: withBase(`/posts/${post.id}`),
      categories: [post.data.category, ...post.data.tags],
    })),
  });
}
