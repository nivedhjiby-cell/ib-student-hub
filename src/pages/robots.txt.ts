import type { APIRoute } from 'astro';
import { withBase } from '../utils/site';

export const prerender = true;

export const GET: APIRoute = () =>
  new Response(
    `User-agent: *\nAllow: /\n\nSitemap: https://nivedhjiby-cell.github.io${withBase('/sitemap-index.xml')}\n`,
    { headers: { 'content-type': 'text/plain; charset=utf-8' } },
  );
