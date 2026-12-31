import { defineMiddleware } from "astro:middleware";
import { getAuthenticatedUser } from "@/lib/auth";
import { publishDueScheduledPosts } from "@/lib/publishing";
import { publicCache, publicCacheKey, cacheableResponse } from "@/lib/public-cache";

export const onRequest = defineMiddleware(async (context, next) => {
    if (context.isPrerendered) return next();
    const { url, cookies, redirect } = context;
    const isAdminRoute = url.pathname.startsWith("/admin");
    const isSafeReadMethod = context.request.method === "GET" || context.request.method === "HEAD";
    const cache = publicCache();
    const cacheKey = publicCacheKey(context.request);
    if (cache && cacheKey) {
        try {
            const hit = await cache.match(cacheKey);
            if (hit) return new Response(hit.body, { status: hit.status, headers: new Headers(hit.headers) });
        } catch {
            // Cache availability must not prevent serving an article.
        }
    }

    // Protect /admin routes
    if (isAdminRoute && url.pathname !== "/admin/login") {
        let user;
        try {
            user = await getAuthenticatedUser({ cookies, locals: context.locals });
        } catch {
            return new Response("暂时无法验证登录状态，请稍后重试。", {
                status: 503, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
            });
        }
        if (!user) {
            return redirect("/admin/login");
        }

        context.locals.currentUser = user;
    }

    // Keep the scheduled publishing fallback on article views, never on R2 range requests.
    const path = url.pathname.replace(/\/$/, "");
    const readsPosts = path === "/posts" || path.startsWith("/posts/") || path === "/rss.xml" ||
        path === "/admin" || path === "/admin/posts";
    if (isSafeReadMethod && readsPosts) {
        try {
            await publishDueScheduledPosts(context);
        } catch (error) {
            console.error("Scheduled publishing check failed", error instanceof Error ? error.name : "unknown");
            return new Response("文章服务暂时不可用，请稍后重试。", {
                status: 503, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
            });
        }
    }

    const response = await next();
    if (cache && cacheKey && cacheableResponse(response)) {
        const headers = new Headers(response.headers);
        headers.set("Cache-Control", "public, max-age=0, s-maxage=30");
        const stored = new Response(response.clone().body, { status: response.status, headers });
        try {
            context.locals.runtime.ctx.waitUntil(cache.put(cacheKey, stored).catch(() => {}));
        } catch {
            // Local adapters may not provide an execution context.
        }
    }
    return response;
});
