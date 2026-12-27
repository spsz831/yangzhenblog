import type { APIRoute } from 'astro';
import { getAuthenticatedUser } from '@/lib/auth';
import { validFile, mediaType } from '@/lib/media-backup';

const headers = { 'Cache-Control': 'private, no-store' };
const fail = (error: string, status: number) => Response.json({ error }, { status, headers });

// Read from R2 directly so a cached public URL cannot supply an older file.
export const GET: APIRoute = async (context) => {
  if (!await getAuthenticatedUser(context)) return fail('请先登录', 401);
  const key = context.url.searchParams.get('key');
  const etag = context.url.searchParams.get('etag');
  if (!key || !etag) return fail('缺少文件信息', 400);
  const object = await context.locals.runtime.env.BUCKET.get(key);
  if (!object) return fail('文件已移除，请刷新列表', 404);
  const contentType = mediaType(key, object.httpMetadata?.contentType ?? '');
  if (object.etag !== etag || !validFile({ key, size: object.size, contentType })) {
    return fail('文件有变动或不支持备份，请刷新列表', 409);
  }
  return new Response(object.body, { headers: {
    ...headers, 'Content-Type': 'application/octet-stream', 'X-Content-Type-Options': 'nosniff',
    'Content-Disposition': 'attachment', 'Content-Length': String(object.size),
  } });
};

export const POST: APIRoute = async (context) => {
  if (!await getAuthenticatedUser(context)) return fail('请先登录', 401);
  const { request, url } = context;
  const key = url.searchParams.get('key') ?? '';
  const contentType = request.headers.get('Content-Type') ?? '';
  const size = Number(request.headers.get('Content-Length'));
  const sha256 = request.headers.get('X-Media-SHA256') ?? '';
  if (!request.body || !validFile({ key, contentType, size }) || !/^[a-f0-9]{64}$/.test(sha256)) {
    return fail('素材路径、类型、大小或校验信息无效', 400);
  }
  try {
    // Protect against a file created between preview and upload.
    const saved = await context.locals.runtime.env.BUCKET.put(key, request.body, {
      httpMetadata: { contentType }, sha256, onlyIf: new Headers({ 'If-None-Match': '*' }),
    });
    return Response.json({ restored: !!saved }, { headers });
  } catch {
    return fail('校验或写入失败，请重新检查备份', 422);
  }
};
