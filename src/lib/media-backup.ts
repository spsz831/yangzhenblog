export type MediaFile = { key: string; size: number; contentType: string };
export const MiB = 1024 * 1024;
export const maxFiles = 2000;
export const maxBatchSize = 256 * MiB;

const types: Record<string, string> = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif',
  webp: 'image/webp', avif: 'image/avif', svg: 'image/svg+xml', bmp: 'image/bmp',
  heic: 'image/heic', heif: 'image/heif', tif: 'image/tiff', tiff: 'image/tiff',
  ico: 'image/x-icon', mp4: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm',
};

export function mediaType(key: string, mime: string) {
  const type = mime.split(';')[0].trim().toLowerCase();
  const extension = key.split('.').pop()?.toLowerCase() ?? '';
  if (Object.values(types).includes(type)) return type;
  return Object.hasOwn(types, extension) ? types[extension] : '';
}

export function validFile(file: MediaFile) {
  const { key, size, contentType } = file;
  if (typeof key !== 'string' || !key || new TextEncoder().encode(key).length > 1024 ||
      /[\\:\x00-\x1f\x7f]/.test(key) || key.split('/').some(part => !part || part === '.' || part === '..')) return false;
  return Object.values(types).includes(contentType) && Number.isSafeInteger(size) &&
    size > 0 && size <= (contentType.startsWith('video/') ? 80 : 10) * MiB;
}
