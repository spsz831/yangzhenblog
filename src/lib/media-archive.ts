import { BlobReader, BlobWriter, TextReader, ZipReader, ZipWriter, type FileEntry } from '@zip.js/zip.js/lib/zip-core-native.js';
import { MiB, maxBatchSize, maxFiles, mediaType, validFile, type MediaFile } from './media-backup';

export type Source = MediaFile & { etag: string };
type RecordFile = MediaFile & { sha256: string };
export type CheckedFile = RecordFile & { blob: Blob };
type Progress = (message: string) => void;
const endpoint = '/api/admin/images/backup?';
const format = 'yangzhenblog-media';

export async function listMedia() {
  const response = await fetch('/api/admin/images?type=all', { cache: 'no-store' });
  if (!response.ok) throw new Error('无法读取媒体库，请检查登录状态或网络。');
  const { images } = await response.json() as { images: Source[] };
  return images.map(item => ({ ...item, contentType: mediaType(item.key, item.contentType) }));
}

export function groupMedia(items: Source[]) {
  const groups: Source[][] = [];
  const excluded: string[] = [];
  let bytes = 0;
  for (const item of items) {
    if (!validFile(item)) {
      excluded.push(item.key);
      continue;
    }
    if (!groups.length || groups[groups.length - 1].length >= maxFiles || bytes + item.size > maxBatchSize) {
      groups.push([]);
      bytes = 0;
    }
    groups[groups.length - 1].push(item);
    bytes += item.size;
  }
  return { groups, excluded };
}

async function digest(bytes: ArrayBuffer) {
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, '0')).join('');
}

export async function makeArchive(items: Source[], progress: Progress) {
  const writer = new ZipWriter(new BlobWriter('application/zip'), { level: 0, useWebWorkers: false });
  const files: RecordFile[] = [];
  for (const { key, etag, size, contentType } of items) {
    progress('正在备份 ' + (files.length + 1) + ' / ' + items.length + ' · ' + key);
    const response = await fetch(endpoint + new URLSearchParams({ key, etag }), { cache: 'no-store' });
    if (!response.ok) throw new Error('读取失败，请刷新后重新备份。文件 ' + key);
    const blob = await response.blob();
    if (blob.size !== size) throw new Error('文件大小不符，请重试。文件 ' + key);
    files.push({ key, size, contentType, sha256: await digest(await blob.arrayBuffer()) });
    await writer.add('files/' + key, new BlobReader(blob));
  }
  const manifest = { format, version: 1, createdAt: new Date().toISOString(), files };
  await writer.add('manifest.json', new TextReader(JSON.stringify(manifest)));
  return writer.close();
}

export async function checkArchive(zip: File, progress: Progress) {
  if (zip.size > maxBatchSize + 10 * MiB) throw new Error('备份包过大，请选择本站生成的单个 ZIP。');
  const reader = new ZipReader(new BlobReader(zip), { useWebWorkers: false });
  const invalid = new Error('备份包格式不符或文件损坏，请选择本站导出的原始 ZIP。');
  try {
    const entries = new Map<string, FileEntry>();
    for await (const entry of reader.getEntriesGenerator()) {
      if (entry.directory || entry.encrypted || entry.compressionMethod !== 0 || entry.compressedSize !== entry.uncompressedSize ||
          entries.has(entry.filename) || entries.size > maxFiles) throw invalid;
      entries.set(entry.filename, entry);
    }
    const index = entries.get('manifest.json');
    if (!index || index.uncompressedSize > 4 * MiB) throw invalid;
    const manifest = JSON.parse(new TextDecoder().decode(await index.arrayBuffer({ checkSignature: true })));
    if (manifest?.format !== format || manifest.version !== 1 || !Array.isArray(manifest.files) ||
        !manifest.files.length || manifest.files.length !== entries.size - 1) throw invalid;
    const files: CheckedFile[] = [];
    let total = 0;
    for (const item of manifest.files as RecordFile[]) {
      if (!item || !validFile(item) || typeof item.sha256 !== 'string') throw invalid;
      const name = 'files/' + item.key;
      const entry = entries.get(name);
      total += item.size;
      if (!entry || entry.uncompressedSize !== item.size || total > maxBatchSize) throw invalid;
      entries.delete(name);
      progress('正在校验 ' + (files.length + 1) + ' / ' + manifest.files.length + ' · ' + item.key);
      const bytes = await entry.arrayBuffer({ checkSignature: true });
      if (bytes.byteLength !== item.size || await digest(bytes) !== item.sha256) throw invalid;
      files.push({ ...item, blob: new Blob([bytes], { type: item.contentType }) });
    }
    return files;
  } catch {
    throw invalid;
  } finally {
    await reader.close();
  }
}

export async function restoreFile(file: CheckedFile) {
  const response = await fetch(endpoint + new URLSearchParams({ key: file.key }), {
    method: 'POST', headers: { 'Content-Type': file.contentType, 'X-Media-SHA256': file.sha256 }, body: file.blob,
  });
  if (!response.ok) throw new Error('恢复失败');
  const result = await response.json() as { restored: boolean };
  return result.restored;
}
