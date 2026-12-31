import type { APIRoute } from 'astro';
import { getDb } from '@/db';
import { posts } from '@/db/schema';
import { createPublicPostVisibilityFilter } from '@/lib/publishing';
import { workCases, caseUrl } from '@/lib/work-cases';
import { navItems } from '@/lib/site';

export const GET: APIRoute = async ({ locals, site }) => {
  try {
    const rows = await getDb(locals.runtime.env.DB).select({ slug: posts.slug }).from(posts)
      .where(createPublicPostVisibilityFilter()).all();
    const paths = [...navItems.map(item => item.href), "/posts/archive", ...workCases.map(work => caseUrl(work.slug)), ...rows.map(post => '/posts/' + encodeURIComponent(post.slug))];
    const urls = paths.map(path => '<url><loc>' + new URL(path, site).href.replaceAll('&', '&amp;') + '</loc></url>');
    return new Response([
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...urls, '</urlset>',
    ].join('\n'), { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
  } catch {
    // Ask crawlers to retry instead of publishing a partial index during an outage.
    return new Response(null, { status: 503, headers: { 'Cache-Control': 'no-store', 'Retry-After': '300' } });
  }
};
