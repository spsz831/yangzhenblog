import { and, desc, eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { posts, postsToTags, tags } from '@/db/schema';
import { createPublicPostVisibilityFilter } from './publishing';

// Reuse the exported tag relation so selection survives JSON backup and restore.
export const featuredTag = '精选';

export async function getFeaturedPosts(db: ReturnType<typeof getDb>) {
  return db.select({ id: posts.id, title: posts.title, slug: posts.slug, excerpt: posts.excerpt,
    coverImage: posts.coverImage, publishedAt: posts.publishedAt }).from(posts)
    .innerJoin(postsToTags, eq(postsToTags.postId, posts.id))
    .innerJoin(tags, eq(tags.id, postsToTags.tagId))
    .where(and(createPublicPostVisibilityFilter(), eq(tags.slug, featuredTag)))
    .orderBy(desc(posts.publishedAt), desc(posts.id)).limit(3).all();
}
