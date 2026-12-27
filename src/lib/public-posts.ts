import { and, desc, eq, inArray, ne } from "drizzle-orm";
import { getDb } from "@/db";
import { categories, posts, postsToCategories, postsToTags, tags } from "@/db/schema";
import { getSuggestedPostCategorySlug, isPostCategorySlug, type PostCategorySlug } from "./post-categories";
import { createPublicPostVisibilityFilter } from "./publishing";

type Db = ReturnType<typeof getDb>;

// Legacy articles without an assigned category still use the editor's suggestion rules.
export async function getPublicCategoryMap(db: Db) {
  const assigned = await db.select({ id: posts.id, title: posts.title, slug: categories.slug })
    .from(posts).leftJoin(postsToCategories, eq(posts.id, postsToCategories.postId))
    .leftJoin(categories, eq(categories.id, postsToCategories.categoryId))
    .where(createPublicPostVisibilityFilter()).all();
  const result = new Map<number, PostCategorySlug | null>();
  const legacy = new Map<number, { title: string; tags: string[] }>();
  for (const row of assigned) {
    if (row.slug && isPostCategorySlug(row.slug)) result.set(row.id, row.slug);
    else if (!legacy.has(row.id)) legacy.set(row.id, { title: row.title, tags: [] });
  }
  for (const id of result.keys()) legacy.delete(id);
  const ids = [...legacy.keys()];
  for (let i = 0; i < ids.length; i += 80) {
    const rows = await db.select({ id: postsToTags.postId, name: tags.name }).from(postsToTags)
      .innerJoin(tags, eq(tags.id, postsToTags.tagId)).where(inArray(postsToTags.postId, ids.slice(i, i + 80))).all();
    for (const row of rows) legacy.get(row.id)?.tags.push(row.name);
  }
  for (const [id, item] of legacy) result.set(id, getSuggestedPostCategorySlug(item, item.tags));
  return result;
}

export async function getPublicTags(db: Db, ids: number[]) {
  if (!ids.length) return [];
  return db.select({ postId: postsToTags.postId, id: tags.id, name: tags.name }).from(postsToTags)
    .innerJoin(tags, eq(tags.id, postsToTags.tagId)).where(inArray(postsToTags.postId, ids)).all();
}

export async function getPostCategory(db: Db, id: number, title: string, tagNames: string[]) {
  const rows = await db.select({ slug: categories.slug }).from(postsToCategories)
    .innerJoin(categories, eq(categories.id, postsToCategories.categoryId))
    .where(eq(postsToCategories.postId, id)).all();
  return rows.find(row => isPostCategorySlug(row.slug))?.slug as PostCategorySlug | undefined
    ?? getSuggestedPostCategorySlug({ title }, tagNames);
}

export async function getRelatedPosts(db: Db, id: number, category: PostCategorySlug | null, tagIds: number[]) {
  const fields = { id: posts.id, title: posts.title, slug: posts.slug, excerpt: posts.excerpt, publishedAt: posts.publishedAt };
  const visible = and(createPublicPostVisibilityFilter(), ne(posts.id, id));
  const same = category ? await db.select(fields).from(posts)
    .innerJoin(postsToCategories, eq(posts.id, postsToCategories.postId))
    .innerJoin(categories, eq(categories.id, postsToCategories.categoryId))
    .where(and(visible, eq(categories.slug, category))).orderBy(desc(posts.publishedAt), desc(posts.id)).limit(8).all() : [];
  const shared = tagIds.length ? await db.selectDistinct(fields).from(posts)
    .innerJoin(postsToTags, eq(posts.id, postsToTags.postId))
    .where(and(visible, inArray(postsToTags.tagId, tagIds.slice(0, 80))))
    .orderBy(desc(posts.publishedAt), desc(posts.id)).limit(8).all() : [];
  const recent = await db.select(fields).from(posts).where(visible)
    .orderBy(desc(posts.publishedAt), desc(posts.id)).limit(3).all();
  const candidates = [...new Map([...same, ...shared, ...recent].map(post => [post.id, post])).values()];
  const rows = await getPublicTags(db, candidates.map(post => post.id));
  const sharedCounts = new Map<number, number>();
  for (const row of rows) if (tagIds.includes(row.id)) sharedCounts.set(row.postId, (sharedCounts.get(row.postId) ?? 0) + 1);
  const sameIds = new Set(same.map(post => post.id));
  return candidates.sort((a, b) => ((sameIds.has(b.id) ? 100 : 0) + (sharedCounts.get(b.id) ?? 0) * 10)
    - ((sameIds.has(a.id) ? 100 : 0) + (sharedCounts.get(a.id) ?? 0) * 10)
    || (b.publishedAt?.getTime() ?? 0) - (a.publishedAt?.getTime() ?? 0)).slice(0, 3);
}
