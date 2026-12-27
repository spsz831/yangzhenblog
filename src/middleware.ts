import { defineMiddleware } from "astro:middleware";
import { getAuthenticatedUser } from "@/lib/auth";
import { publishDueScheduledPosts } from "@/lib/publishing";

export const onRequest = defineMiddleware(async (context, next) => {
    const { url, cookies, redirect } = context;
    const isAdminRoute = url.pathname.startsWith("/admin");
    const isSafeReadMethod = context.request.method === "GET" || context.request.method === "HEAD";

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

    return next();
});
