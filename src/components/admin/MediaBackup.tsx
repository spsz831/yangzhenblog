import { useEffect, useState } from 'react';
import { Download, ArchiveRestore } from 'lucide-react';
import { checkArchive, groupMedia, listMedia, makeArchive, restoreFile, type CheckedFile, type Source } from '@/lib/media-archive';
import { MiB, type MediaFile } from '@/lib/media-backup';

const button = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#294e6b] px-4 text-sm font-medium text-white hover:bg-[#1f3d54] disabled:opacity-50';
const panel = 'space-y-4 rounded-xl border border-[#e2e7e5] bg-[#fdfdfb] p-5 sm:p-6';
const size = (items: MediaFile[]) => {
  const bytes = items.reduce((sum, item) => sum + item.size, 0);
  return bytes < MiB ? Math.ceil(bytes / 1024) + ' KB' : (bytes / MiB).toFixed(1) + ' MB';
};

type Preview = { files: CheckedFile[]; existing: Map<string, Source> };

export default function MediaBackup() {
  const [items, setItems] = useState<Source[] | null>(null);
  const [busy, setBusy] = useState(true);
  const [message, setMessage] = useState('正在读取媒体库…');
  const [error, setError] = useState('');
  const [preview, setPreview] = useState<Preview | null>(null);
  const [failed, setFailed] = useState<string[]>([]);
  const [downloaded, setDownloaded] = useState<number[]>([]);
  const { groups, excluded } = groupMedia(items ?? []);
  const missing = preview?.files.filter(file => !preview.existing.has(file.key)) ?? [];

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError('');
    setFailed([]);
    setMessage('');
    try { await action(); }
    catch (e) {
      setError(e instanceof Error ? e.message : '操作失败，请重试。');
      setMessage('');
    } finally { setBusy(false); }
  }

  useEffect(() => { void run(async () => setItems(await listMedia())); }, []);

  async function download(group: Source[], i: number) {
    const blob = await makeArchive(group, setMessage);
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    const date = new Date().toISOString().slice(0, 10);
    link.download = 'yangzhenblog-media-' + date + '-' + (i + 1) + '-of-' + groups.length + '.zip';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
    setDownloaded(current => [...current, i]);
    setMessage('已发起下载，请在浏览器的下载记录中确认文件已保存。');
  }

  async function inspect(file: File) {
    setPreview(null);
    setMessage('正在检查备份包…');
    const files = await checkArchive(file, setMessage);
    const current = await listMedia();
    setPreview({ files, existing: new Map(current.map(item => [item.key, item])) });
    setMessage('');
  }

  async function restore() {
    if (!preview || !missing.length) return;
    const failures: string[] = [];
    let restored = 0;
    for (const [index, file] of missing.entries()) {
      setMessage('正在恢复 ' + (index + 1) + ' / ' + missing.length + ' · ' + file.key);
      try { if (await restoreFile(file)) restored++; }
      catch { failures.push(file.key); }
    }
    const skipped = preview.files.length - restored - failures.length;
    setMessage('已恢复 ' + restored + ' 个，跳过 ' + skipped + ' 个，失败 ' + failures.length + ' 个。');
    setFailed(failures);
    setPreview(null);
    setDownloaded([]);
    try { setItems(await listMedia()); }
    catch { setItems(null); setError('无法更新媒体列表，请刷新页面。'); }
  }

  return <div className="space-y-5 text-sm leading-6 text-slate-600">
    <section className={panel}>
      <h2 className="flex items-center gap-2 text-lg font-semibold text-[#20394b]"><Download size={19} />下载备份</h2>
      {items && <p>图片 {items.filter(x => x.contentType.startsWith('image/')).length} 张 · 视频 {items.filter(x => x.contentType.startsWith('video/')).length} 个 · 共 {size(items)}</p>}
      {excluded.length > 0 && <div role="alert" className="break-all text-amber-800">以下文件因路径、格式或大小限制无法打包，请单独保存（图片上限 10 MB，视频上限 80 MB）{excluded.map(key => <p key={key}>{key}</p>)}</div>}
      {groups.length > 1 && <p>请逐个下载全部 {groups.length} 包。恢复时，每包单独选择。</p>}
      <div className="flex flex-wrap gap-2">{groups.map((group, i) => <button key={i} disabled={busy} className={button} onClick={() => run(() => download(group, i))}>
        {downloaded.includes(i) ? '重新下载' : '下载'} ZIP {groups.length > 1 && (i + 1) + ' / ' + groups.length} · {size(group)}
      </button>)}</div>
    </section>
    <section className={panel}>
      <h2 className="flex items-center gap-2 text-lg font-semibold text-[#20394b]"><ArchiveRestore size={19} />恢复素材</h2>
      <p>选择本站导出的 ZIP，无需解压。校验通过后可按原路径补回缺失文件，已有文件一律跳过。</p>
      <input type="file" accept=".zip,application/zip" aria-label="选择媒体备份 ZIP" disabled={busy}
        className="block w-full text-sm file:mr-3 file:cursor-pointer file:rounded-lg file:border file:border-[#dfe6e5] file:bg-white file:px-4 file:py-3 file:text-[#294e6b]"
        onChange={event => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = '';
          if (file) void run(() => inspect(file));
        }} />
      {preview && <div className="space-y-3">
        <p className="font-medium text-[#20394b]">校验通过 · 待恢复 {missing.length} 个 · 已存在 {preview.files.length - missing.length} 个</p>
        <ul className="max-h-64 divide-y divide-slate-100 overflow-y-auto rounded-lg border bg-white px-3">
          {preview.files.map(file => {
            const current = preview.existing.get(file.key);
            return <li key={file.key} className="flex flex-wrap justify-between gap-x-3 py-2">
              <span className="break-all">{file.key}</span>
              <span className={current ? 'text-slate-500' : 'text-emerald-800'}>{!current ? '待恢复' : current.size === file.size ? '已存在，跳过' : '大小不同，跳过'}</span>
            </li>;
          })}
        </ul>
        {missing.length > 0 && <button disabled={busy} className={button} onClick={() => run(restore)}>确认恢复 {missing.length} 个文件</button>}
      </div>}
    </section>
    <div role="status" className="break-all text-[#294e6b]">{message}</div>
    {error && <p role="alert" className="text-red-700">{error}</p>}
    {failed.length > 0 && <div role="alert" className="break-all text-red-700">请检查登录状态和网络后重新选择原备份包，重试以下文件。{failed.map(key => <p key={key}>{key}</p>)}</div>}
  </div>;
}
