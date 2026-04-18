import type { APIRoute } from 'astro';

export const prerender = false;

export const GET: APIRoute = async () => {
  const site = import.meta.env.PUBLIC_SITE_URL || 'https://orrizo.vercel.app';
  const body = `User-agent: *
Allow: /
Disallow: /api/

Sitemap: ${site}/sitemap.xml
`;
  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
