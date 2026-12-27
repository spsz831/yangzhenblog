import type { APIRoute, APIContext } from "astro";
import { getAuthenticatedUser } from "@/lib/auth";

const imageExtensions = /\.(?:jpe?g|png|gif|webp|avif|svg)$/i;
const videoExtensions = /\.(?:mp4|webm|mov)$/i;
const videoTypes: Record<string, string> = { "video/mp4": ".mp4", "video/webm": ".webm", "video/quicktime": ".mov" };
const maxVideoSize = 80 * 1024 * 1024;
const mediaPath = (prefix: string, key: string) => `/${prefix}/${key.split("/").map(encodeURIComponent).join("/")}`;
const authorized = async (context: APIContext) => Boolean(await getAuthenticatedUser(context));
const unauthorized = () => new Response("请先登录", { status: 401 });

export const GET: APIRoute = async (context) => {
    if (!await authorized(context)) return unauthorized();
    const bucket = context.locals.runtime.env.BUCKET;
    const type = context.url.searchParams.get("type") ?? "image";
    const images = [];
    let cursor: string | undefined;
    do {
        const page = await bucket.list({ cursor, include: ["httpMetadata"] });
        for (const obj of page.objects) {
            if (obj.key.endsWith("/")) continue;
            const contentType = obj.httpMetadata?.contentType ?? "";
            const kind = videoExtensions.test(obj.key) || contentType.startsWith("video/") ? "video"
                : imageExtensions.test(obj.key) || contentType.startsWith("image/") ? "image" : null;
            if (!kind || (type !== "all" && type !== kind)) continue;
            images.push({ key: obj.key, size: obj.size, uploadedAt: obj.uploaded, kind, etag: obj.etag, contentType, url: mediaPath(kind === "video" ? "media" : "images", obj.key) });
        }
        cursor = page.truncated ? page.cursor : undefined;
    } while (cursor);
    return Response.json({ images }, { headers: { "Cache-Control": "private, no-store" } });
};

export const POST: APIRoute = async (context) => {
    if (!await authorized(context)) return unauthorized();
    const { request, locals, url } = context;
    const bucket = locals.runtime.env.BUCKET;
    if (url.searchParams.get("type") === "video") {
        const contentType = (request.headers.get("content-type") ?? "").split(";")[0].toLowerCase();
        const extension = videoTypes[contentType];
        const length = Number(request.headers.get("content-length"));
        if (!extension) return new Response("仅支持 MP4、WebM 或 MOV 视频", { status: 415 });
        if (!Number.isSafeInteger(length) || length <= 0 || length > maxVideoSize || !request.body) return new Response("视频大小须在 80MB 以内", { status: 413 });
        let originalName = "video";
        try { originalName = decodeURIComponent(request.headers.get("x-file-name") ?? "video"); } catch { /* Use the fallback name. */ }
        const label = originalName.replace(/\.[^.]+$/, "").normalize("NFKD").replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60).toLowerCase() || "video";
        const key = `videos/${Date.now()}-${crypto.randomUUID().slice(0, 8)}-${label}${extension}`;
        await bucket.put(key, request.body, { httpMetadata: { contentType } });
        return Response.json({ success: true, image: { key, size: length, uploadedAt: new Date(), kind: "video", url: mediaPath("media", key) } });
    }
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File) || !file.type.startsWith("image/")) return new Response("请选择图片", { status: 400 });
    if (file.size > 10 * 1024 * 1024) return new Response("图片大小不能超过 10MB", { status: 413 });
    const normalizedName = file.name.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").toLowerCase() || "image";
    const key = `${Date.now()}-${normalizedName}`;
    await bucket.put(key, file, { httpMetadata: { contentType: file.type } });
    return Response.json({ success: true, image: { key, size: file.size, uploadedAt: new Date(), kind: "image", url: mediaPath("images", key) } });
};

export const DELETE: APIRoute = async (context) => {
    if (!await authorized(context)) return unauthorized();
    const body: unknown = await context.request.json().catch(() => null);
    const key = body && typeof body === "object" && "key" in body ? body.key : null;
    if (typeof key !== "string" || key.trim() === "" || key.endsWith("/")) return Response.json({ error: "Missing media key" }, { status: 400 });
    await context.locals.runtime.env.BUCKET.delete(key);
    return Response.json({ success: true, key });
};
