import type { APIRoute } from "astro";
import { getAuthenticatedUser } from "@/lib/auth";

export const DELETE: APIRoute = async (context) => {
    if (!await getAuthenticatedUser(context)) return new Response("请先登录", { status: 401 });
    const { params, locals } = context;
    const bucket = locals.runtime.env.BUCKET;
    const key = params.id;

    if (!key) {
        return new Response("Missing key", { status: 400 });
    }

    await bucket.delete(key);

    return new Response(JSON.stringify({ success: true }), {
        headers: { "Content-Type": "application/json" },
    });
};
