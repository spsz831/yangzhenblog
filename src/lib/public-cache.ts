// Cache only anonymous public HTML. Each Cloudflare location has its own cache.
export function publicCacheKey(request: Request): Request | null {
  if (request.method !== "GET" || request.headers.has("authorization") ||
      /(?:^|;\s*)admin_session=/.test(request.headers.get("cookie") ?? "")) return null;
  const url = new URL(request.url);
  if (url.pathname !== "/posts" && !/^\/posts\/[^/]+\/?$/.test(url.pathname)) return null;
  for (const key of url.searchParams.keys()) {
    if (key !== "page" && key !== "category") return null;
  }
  if (url.search.length > 100) return null;
  url.searchParams.sort();
  url.searchParams.set("_cache", "posts-v1");
  return new Request(url.toString(), { method: "GET" });
}

export function publicCache() {
  return typeof caches !== "undefined" ? (caches as CacheStorage & { default?: Cache }).default : undefined;
}

export function cacheableResponse(response: Response) {
  return response.status === 200 && !response.headers.has("set-cookie") &&
    (response.headers.get("content-type") ?? "").includes("text/html") &&
    !/private|no-store/i.test(response.headers.get("cache-control") ?? "");
}
