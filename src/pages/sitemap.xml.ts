import type { APIRoute } from 'astro';

export const prerender = false;

export const GET: APIRoute = async () => {
  const site = import.meta.env.PUBLIC_SITE_URL || 'https://orrizo.vercel.app';
  const pages = ['', 'menu', 'reservations', 'about', 'contact'];
  const now = new Date().toISOString();

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(p => `  <url>
    <loc>${site}/${p}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${p === '' ? '1.0' : '0.8'}</priority>
  </url>`).join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
