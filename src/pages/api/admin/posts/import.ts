import type { APIRoute } from "astro";
import { getAuthenticatedUser } from "@/lib/auth";

type Item = { slug: string; title: string; content: string; status: "draft" | "published" | "scheduled"; excerpt: string | null; metaTitle: string | null; metaDescription: string | null; coverImage: string | null; publishedAt: number | null; createdAt: number | null; updatedAt: number | null; likes: number; tags: {name: string; slug: string}[]; categories: {name: string; slug: string}[] };
const headers = { "Cache-Control": "private, no-store" };
const fail = (error: string, status = 400) => Response.json({ error }, { status, headers });
const optionalText = (v: unknown) => v == null ? null : typeof v === "string" ? v : undefined;
const date = (v: unknown) => { if (v == null) return null; if (typeof v !== "string") return undefined; const n = Date.parse(v); return Number.isFinite(n) ? Math.floor(n / 1000) : undefined; };
const labels = (v: unknown): { name: string; slug: string }[] | null => {
  if (!Array.isArray(v) || v.length > 100) return null;
  const result: {name: string; slug: string}[] = []; const seen = new Set<string>();
  for (const x of v) { if (!x || typeof x !== "object" || typeof x.name !== "string" || typeof x.slug !== "string" || !x.name.trim() || !x.slug.trim() || x.name.length > 200 || x.slug.length > 200) return null; if (!seen.has(x.slug)) { seen.add(x.slug); result.push({name: x.name, slug: x.slug}); } }
  return result;
};
function validate(raw: unknown): Item[] | null {
  if (!raw || typeof raw !== "object" || !("format" in raw) || raw.format !== "yangzhenblog-posts" || !("version" in raw) || raw.version !== 1 || !("posts" in raw) || !Array.isArray(raw.posts) || raw.posts.length > 500) return null;
  const items: Item[] = [];
  for (const x of raw.posts) {
    if (!x || typeof x !== "object" || typeof x.slug !== "string" || !x.slug.trim() || x.slug.length > 200 || typeof x.title !== "string" || !x.title.trim() || x.title.length > 500 || typeof x.content !== "string" || x.content.length > 1000000 || !["draft", "published", "scheduled"].includes(x.status)) return null;
    const excerpt=optionalText(x.excerpt), metaTitle=optionalText(x.metaTitle), metaDescription=optionalText(x.metaDescription), coverImage=optionalText(x.coverImage);
    const publishedAt=date(x.publishedAt), createdAt=date(x.createdAt), updatedAt=date(x.updatedAt), tagList=labels(x.tags), categoryList=labels(x.categories);
    if ([excerpt,metaTitle,metaDescription,coverImage,publishedAt,createdAt,updatedAt].includes(undefined) || !tagList || !categoryList || !Number.isSafeInteger(x.likes ?? 0) || (x.likes ?? 0) < 0) return null;
    items.push({slug:x.slug,title:x.title,content:x.content,status:x.status,excerpt:excerpt!,metaTitle:metaTitle!,metaDescription:metaDescription!,coverImage:coverImage!,publishedAt:publishedAt!,createdAt:createdAt!,updatedAt:updatedAt!,likes:x.likes ?? 0,tags:tagList,categories:categoryList});
  }
  return items;
}
export const POST: APIRoute = async (context) => {
  if (!await getAuthenticatedUser(context)) return fail("请先登录", 401);
  const length = Number(context.request.headers.get("content-length") ?? 0);
  if (length > 5 * 1024 * 1024) return fail("文件不能超过 5MB", 413);
  const rawText = await context.request.text();
  if (new TextEncoder().encode(rawText).length > 5 * 1024 * 1024) return fail("文件不能超过 5MB", 413);
  let body: { action?: string; restoreStatus?: boolean; data?: unknown };
  try { body = JSON.parse(rawText); } catch { return fail("JSON 格式无效"); }
  if (!body || !["preview", "import"].includes(body.action ?? "")) return fail("请求无效");
  const items = validate(body.data); if (!items) return fail("文件格式或文章数据无效，请使用本站导出的 JSON（最多 500 篇）。");
  const db = context.locals.runtime.env.DB;
  const existing = await db.prepare("SELECT slug FROM posts").all<{slug:string}>();
  const slugs = new Set(existing.results.map(x => x.slug)); const seen = new Set<string>();
  const rows = items.map((item) => { const reason = seen.has(item.slug) ? "文件内链接重复" : slugs.has(item.slug) ? "链接已存在" : null; seen.add(item.slug); return {slug:item.slug,title:item.title,status:item.status,reason}; });
  if (body.action === "preview") return Response.json({rows, importable:rows.filter(x=>!x.reason).length, skipped:rows.filter(x=>x.reason).length}, {headers});
  let imported=0; const failed: {slug:string; reason:string}[]=[];
  for (let i=0;i<items.length;i++) {
    if (rows[i].reason) continue;
    const x=items[i];
    try {
      const status = body.restoreStatus ? x.status : "draft";
      if (status !== "draft" && x.publishedAt === null) { failed.push({slug:x.slug,reason:"原发布状态缺少发布时间"}); continue; }
      const statements = [db.prepare("INSERT INTO posts (slug,title,content,excerpt,meta_title,meta_description,cover_image,status,published_at,created_at,updated_at,likes) VALUES (?,?,?,?,?,?,?,?,?,COALESCE(?,unixepoch()),COALESCE(?,unixepoch()),?)").bind(x.slug,x.title,x.content,x.excerpt,x.metaTitle,x.metaDescription,x.coverImage,status,x.publishedAt,x.createdAt,x.updatedAt,x.likes)];
      for (const tag of x.tags) { statements.push(db.prepare("INSERT INTO tags (name,slug) VALUES (?,?) ON CONFLICT(slug) DO NOTHING").bind(tag.name,tag.slug)); statements.push(db.prepare("INSERT INTO posts_to_tags (post_id,tag_id) SELECT posts.id,tags.id FROM posts,tags WHERE posts.slug=? AND tags.slug=?").bind(x.slug,tag.slug)); }
      for (const category of x.categories) { statements.push(db.prepare("INSERT INTO categories (name,slug) VALUES (?,?) ON CONFLICT(slug) DO NOTHING").bind(category.name,category.slug)); statements.push(db.prepare("INSERT INTO posts_to_categories (post_id,category_id) SELECT posts.id,categories.id FROM posts,categories WHERE posts.slug=? AND categories.slug=?").bind(x.slug,category.slug)); }
      await db.batch(statements); imported++;
    } catch { failed.push({slug:x.slug,reason:"写入失败或链接已被占用"}); }
  }
  return Response.json({imported,skipped:rows.filter(x=>x.reason).length,failed}, {headers});
};
