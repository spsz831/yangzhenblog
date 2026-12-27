import type { APIRoute } from "astro";
import { getAuthenticatedUser } from "@/lib/auth";
import { getDb } from "@/db";
import { categories, posts, postsToCategories, postsToTags, tags } from "@/db/schema";
import { eq } from "drizzle-orm";

export const GET: APIRoute = async (context) => {
  if (!await getAuthenticatedUser(context)) return new Response("请先登录", { status: 401, headers: { "Cache-Control": "no-store" } });
  const db = getDb(context.locals.runtime.env.DB);
  const [allPosts, tagRows, categoryRows] = await Promise.all([
    db.select().from(posts).all(),
    db.select({ postId: postsToTags.postId, name: tags.name, slug: tags.slug }).from(postsToTags).innerJoin(tags, eq(postsToTags.tagId, tags.id)).all(),
    db.select({ postId: postsToCategories.postId, name: categories.name, slug: categories.slug }).from(postsToCategories).innerJoin(categories, eq(postsToCategories.categoryId, categories.id)).all(),
  ]);
  const exportedPosts = allPosts.map((post) => ({
    ...post,
    tags: tagRows.filter((row) => row.postId === post.id).map(({ name, slug }) => ({ name, slug })),
    categories: categoryRows.filter((row) => row.postId === post.id).map(({ name, slug }) => ({ name, slug })),
  }));
  const payload = { format: "yangzhenblog-posts", version: 1, exportedAt: new Date().toISOString(), posts: exportedPosts };
  return new Response(JSON.stringify(payload, null, 2), { headers: {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Disposition": `attachment; filename="yangzhenblog-posts-${new Date().toISOString().slice(0, 10)}.json"`,
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  } });
};
