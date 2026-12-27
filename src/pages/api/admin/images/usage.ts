import type { APIRoute } from "astro";
import { getAuthenticatedUser } from "@/lib/auth";
import { getDb } from "@/db";
import { posts } from "@/db/schema";
import { featuredPortfolioVideo, portfolioVideos } from "@/lib/portfolio-videos";

// Only match full media paths on this site, never a bare filename.
function containsMedia(text: string | null, key: string, origin: string): boolean {
  if (!text) return false;
  const candidates = text.match(/(?:https?:\/\/[^\s"'<>()[\]]+)?\/(?:images|media)\/[^\s"'<>()[\]]+/gi) ?? [];
  return candidates.some((candidate) => {
    try {
      const url = new URL(candidate, origin);
      if (url.origin !== origin && url.hostname !== "yangzhenai.top") return false;
      const path = decodeURIComponent(url.pathname);
      return path === `/images/${key}` || path === `/media/${key}`;
    } catch { return false; }
  });
}

export const GET: APIRoute = async (context) => {
  if (!await getAuthenticatedUser(context)) return new Response("请先登录", { status: 401 });
  const key = context.url.searchParams.get("key");
  if (!key || key.length > 1024 || key.endsWith("/")) return Response.json({ error: "无效的素材" }, { status: 400 });
  const rows = await getDb(context.locals.runtime.env.DB).select({ id: posts.id, title: posts.title, status: posts.status, content: posts.content, cover: posts.coverImage }).from(posts).all();
  const articles = rows.filter((post) => containsMedia(post.content, key, context.url.origin) || containsMedia(post.cover, key, context.url.origin))
    .map(({ id, title, status }) => ({ id, title, status }));
  const works = [featuredPortfolioVideo, ...portfolioVideos].filter((video) => containsMedia(video.src, key, context.url.origin))
    .map(({ title }) => ({ title, url: "/portfolio?category=video" }));
  return Response.json({ articles, works }, { headers: { "Cache-Control": "private, no-store" } });
};
