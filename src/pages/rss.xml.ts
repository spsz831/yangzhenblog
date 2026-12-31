import { siteDescription } from "@/lib/site";
import rss from '@astrojs/rss';
import { getDb } from "@/db";
import { posts } from "@/db/schema";
import { desc } from "drizzle-orm";
import type { APIContext } from 'astro';
import { createPublicPostVisibilityFilter } from "@/lib/publishing";

export async function GET(context: APIContext) {
    const db = getDb(context.locals.runtime.env.DB);
    const publishedPosts = await db.select({ title: posts.title, slug: posts.slug, excerpt: posts.excerpt, publishedAt: posts.publishedAt }).from(posts)
        .where(createPublicPostVisibilityFilter())
        .orderBy(desc(posts.publishedAt)).all();

    return rss({
        title: '杨振博客',
        description: siteDescription,
        customData: '<language>zh-CN</language>',
        site: context.site ?? 'https://yangzhenai.top',
        items: publishedPosts.map((post) => ({
            title: post.title,
            pubDate: post.publishedAt!,
            description: post.excerpt || '',
            link: `/posts/${encodeURIComponent(post.slug)}`,
        })),
    });
}
