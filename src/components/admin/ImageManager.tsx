import React, { useState, useEffect, useMemo, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Trash2, Copy, Upload, Loader2, Search, Eye, RefreshCw, Video, Image as ImageIcon, Play } from "lucide-react";
import { format } from "date-fns";

type MediaUsage = { articles: { id: number; title: string; status: string }[]; works: { title: string; url: string }[] };

interface ImageItem {
    key: string;
    size: number;
    uploadedAt: string;
    url: string;
    kind: "image" | "video";
}

function VideoThumbnail({ url }: { url: string }) {
    const container = useRef<HTMLSpanElement>(null);
    const [visible, setVisible] = useState(false);
    const [ready, setReady] = useState(false);
    const [failed, setFailed] = useState(false);
    useEffect(() => {
        const element = container.current;
        if (!element) return;
        if (!("IntersectionObserver" in window)) { setVisible(true); return; }
        const observer = new IntersectionObserver((entries) => { if (entries.some((entry) => entry.isIntersecting)) { setVisible(true); observer.disconnect(); } }, { rootMargin: "160px" });
        observer.observe(element);
        return () => observer.disconnect();
    }, []);
    return <span ref={container} className="absolute inset-0 flex items-center justify-center bg-[#e9eff1] text-[#607f91]">
        {visible && !failed && <video src={url} muted playsInline preload="metadata" aria-hidden="true" className={`absolute inset-0 h-full w-full object-cover ${ready ? "opacity-100" : "opacity-0"}`} onLoadedMetadata={(event) => { const video=event.currentTarget; if (Number.isFinite(video.duration) && video.duration > 0.2) video.currentTime=Math.min(1,video.duration / 2); }} onSeeked={() => setReady(true)} onLoadedData={(event) => { if (event.currentTarget.currentTime === 0) setReady(true); }} onError={() => setFailed(true)} />}
        <span className="relative flex h-11 w-11 items-center justify-center rounded-full bg-white/90"><Play className="ml-0.5 h-5 w-5" /></span>
        {!ready && <span className="absolute bottom-3 rounded bg-white/90 px-2 py-1 text-xs font-medium">视频 · 点击预览</span>}
    </span>;
}

export function ImageManager() {
    const [images, setImages] = useState<ImageItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [uploading, setUploading] = useState(false);
    const [search, setSearch] = useState("");
    const [sortMode, setSortMode] = useState<"newest" | "oldest" | "name">("newest");
    const [mediaType, setMediaType] = useState<"all" | "image" | "video">("all");
    const [page, setPage] = useState(1);
    const [previewImage, setPreviewImage] = useState<ImageItem | null>(null);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [notice, setNotice] = useState("");
    const [usageItem, setUsageItem] = useState<ImageItem | null>(null);
    const [usage, setUsage] = useState<MediaUsage | null>(null);
    const [usageError, setUsageError] = useState("");
    const usageDialog = useRef<HTMLDialogElement>(null);
    const pageSize = 12;
    const previewDialog = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        if (previewImage && previewDialog.current && !previewDialog.current.open) previewDialog.current.showModal();
    }, [previewImage]);

    const fetchImages = async () => {
        setLoading(true);
        setLoadError("");
        try {
            const res = await fetch("/api/admin/images?type=all");
            if (!res.ok) throw new Error("无法读取媒体库，请确认登录状态");
            const data = await res.json() as { images: ImageItem[] };
            setImages(data.images);
        } catch (error) {
            console.error("Failed to fetch images", error);
            setLoadError("读取媒体库失败，请检查登录状态或网络后刷新。");
        } finally {
            setLoading(false);
        }
    };

    const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!['video/mp4', 'video/webm', 'video/quicktime'].includes(file.type)) { alert("请选择 MP4、WebM 或 MOV 视频"); e.target.value = ""; return; }
        if (file.size > 80 * 1024 * 1024) { alert("视频大小不能超过 80MB"); e.target.value = ""; return; }
        setUploading(true);
        setUploadProgress(0);
        try {
            await new Promise<void>((resolve, reject) => {
                const xhr = new XMLHttpRequest();
                xhr.open("POST", "/api/admin/images?type=video");
                xhr.setRequestHeader("Content-Type", file.type);
                xhr.setRequestHeader("X-File-Name", encodeURIComponent(file.name));
                xhr.upload.onprogress = (event) => { if (event.lengthComputable) setUploadProgress(Math.round(event.loaded / event.total * 100)); };
                xhr.onload = () => xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(xhr.responseText || "上传失败"));
                xhr.onerror = () => reject(new Error("网络连接失败"));
                xhr.send(file);
            });
            setSearch("");
            setMediaType("video");
            await fetchImages();
            setNotice("视频上传成功");
        } catch (error) { alert(error instanceof Error ? error.message : "上传失败，请重试"); }
        finally { setUploading(false); setUploadProgress(0); e.target.value = ""; }
    };

    useEffect(() => {
        fetchImages();
    }, []);

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 10 * 1024 * 1024) {
            alert("文件大小不能超过 10MB");
            e.target.value = "";
            return;
        }

        setUploading(true);
        setUploadProgress(0);
        const formData = new FormData();
        formData.append("file", file);

        try {
            await new Promise<void>((resolve, reject) => {
                const xhr = new XMLHttpRequest();
                xhr.open("POST", "/api/admin/images");
                xhr.upload.addEventListener("progress", (event) => {
                    if (!event.lengthComputable) return;
                    setUploadProgress(Math.round((event.loaded / event.total) * 100));
                });
                xhr.onload = () => {
                    if (xhr.status >= 200 && xhr.status < 300) {
                        resolve();
                        return;
                    }
                    reject(new Error("Upload failed"));
                };
                xhr.onerror = () => reject(new Error("Upload failed"));
                xhr.send(formData);
            });
            setSearch("");
            setMediaType("image");
            await fetchImages();
            setNotice("图片上传成功");
        } catch (error) {
            alert("上传失败，请重试");
        } finally {
            setUploading(false);
            setUploadProgress(0);
            e.target.value = "";
        }
    };

    const getUsage = async (key: string): Promise<MediaUsage> => {
        const res = await fetch(`/api/admin/images/usage?key=${encodeURIComponent(key)}`);
        if (!res.ok) throw new Error("引用检查失败，请重试");
        return await res.json() as MediaUsage;
    };
    const showUsage = async (item: ImageItem) => {
        setUsageItem(item); setUsage(null); setUsageError("");
        try { setUsage(await getUsage(item.key)); }
        catch { setUsageError("引用检查失败，请检查网络后重试。"); }
    };
    useEffect(() => { if (usageItem && usageDialog.current && !usageDialog.current.open) usageDialog.current.showModal(); }, [usageItem]);

    const handleDelete = async (key: string) => {
        let found: MediaUsage;
        try { found = await getUsage(key); } catch { alert("无法检查素材引用，未删除。请检查网络后重试。"); return false; }
        const references = [...found.articles.map((x) => `文章：${x.title}`), ...found.works.map((x) => `作品：${x.title}`)];
        if (!confirm(`确定删除 ${key} 吗？\n${references.length ? `发现以下引用，删除后将无法显示或播放：\n${references.join("\n")}` : "未发现站内引用。"}\n外部网站和未保存草稿未纳入检查。`)) return false;

        try {
            const res = await fetch(`/api/admin/images`, {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ key }),
            });
            if (!res.ok) throw new Error("Delete failed");
            setImages((current) => current.filter((img) => img.key !== key));
            setPage(1);
            setNotice("文件已删除");
            return true;
        } catch (error) {
            alert("删除失败");
            return false;
        }
    };

    const handleCopy = async (url: string) => {
        try { await navigator.clipboard.writeText(window.location.origin + url); setNotice("链接已复制"); }
        catch { setNotice("复制失败，请从预览中手动复制链接。"); }
    };

    const groupedImages = useMemo(() => {
        const filtered = images
            .filter((img) => img.key.toLowerCase().includes(search.trim().toLowerCase()))
            .filter((img) => mediaType === "all" || img.kind === mediaType)
            .sort((a, b) => {
                if (sortMode === "name") return a.key.localeCompare(b.key, "zh-CN");
                const left = new Date(a.uploadedAt).getTime();
                const right = new Date(b.uploadedAt).getTime();
                return sortMode === "oldest" ? left - right : right - left;
            });

        const paged = filtered.slice((page - 1) * pageSize, page * pageSize);
        return {
            total: filtered.length,
            pages: Math.max(1, Math.ceil(filtered.length / pageSize)),
            items: paged.reduce<Record<string, ImageItem[]>>((acc, item) => {
                const key = format(new Date(item.uploadedAt), "yyyy 年 MM 月");
                acc[key] ||= [];
                acc[key].push(item);
                return acc;
            }, {}),
        };
    }, [images, page, search, sortMode, mediaType]);

    useEffect(() => {
        setPage(1);
    }, [search, sortMode, mediaType]);

    const formatSize = (bytes: number) => {
        if (bytes === 0) return "0 B";
        const k = 1024;
        const sizes = ["B", "KB", "MB", "GB"];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div><p className="text-sm text-slate-600">图片最大 10MB，视频最大 80MB（MP4、WebM、MOV）。</p></div>
                <div className="flex flex-wrap items-center gap-2">
                    <label className={`inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#294e6b] px-4 text-sm font-medium text-white ${uploading ? "opacity-50" : "cursor-pointer hover:bg-[#1f3d54]"}`}><Upload size={16} />上传图片<input type="file" id="image-upload" className="sr-only" accept="image/*" onChange={handleUpload} disabled={uploading} /></label>
                    <label className={`inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 ${uploading ? "opacity-50" : "cursor-pointer hover:bg-slate-50"}`}><Video size={16} />上传视频<input type="file" id="video-upload" className="sr-only" accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov" onChange={handleVideoUpload} disabled={uploading} /></label>
                </div>
            </div>
            <div className="rounded-xl border border-[#e7eae8] bg-[#fdfdfb] p-4 sm:p-5">
                <div className="flex flex-wrap items-center gap-3">
                    <div className="relative min-w-[180px] flex-1"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" /><input aria-label="搜索文件名" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="搜索文件名" className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200" /></div>
                    <select aria-label="媒体类型" value={mediaType} onChange={(event) => setMediaType(event.target.value as "all" | "image" | "video")} className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700"><option value="all">全部类型</option><option value="image">图片</option><option value="video">视频</option></select>
                    <select aria-label="排序方式" value={sortMode} onChange={(event) => setSortMode(event.target.value as "newest" | "oldest" | "name")} className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700"><option value="newest">最新优先</option><option value="oldest">最早优先</option><option value="name">名称排序</option></select>
                    <Button variant="outline" onClick={fetchImages} disabled={loading} className="rounded-lg">{loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}刷新</Button>
                </div>
                {uploading && <div className="mt-4 space-y-2"><div className="h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full bg-[#315e7a] transition-all" style={{ width: `${uploadProgress}%` }} /></div><p className="text-xs text-slate-600" role="status">上传进度 {uploadProgress}%</p></div>}
            </div>
            <div className="flex min-h-5 flex-wrap items-center justify-between gap-2 text-sm text-slate-500"><span>{loading ? "正在读取媒体库…" : `共 ${groupedImages.total} 个文件`}</span><span role="status" aria-live="polite">{notice}</span></div>
            {loading ? <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-slate-500" /></div> : loadError ? <p role="alert" className="rounded-xl border border-red-200 bg-white p-4 text-sm text-red-700">{loadError}</p> : groupedImages.total === 0 ? <div className="rounded-xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center text-sm text-slate-500">{search || mediaType !== "all" ? "当前条件下没有匹配的文件。" : "暂无媒体文件，可通过上方按钮上传。"}</div> : (
                <div className="space-y-8">{Object.entries(groupedImages.items).map(([group, groupItems]) => <section key={group} className="space-y-3"><div className="flex items-center justify-between"><h2 className="text-sm font-medium text-slate-700">{group}</h2><span className="text-xs text-slate-500">{groupItems.length} 个文件</span></div>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">{groupItems.map((img) => <article key={img.key} className="min-w-0 overflow-hidden rounded-xl border border-[#e7eae8] bg-[#fdfdfb]"><button type="button" aria-label={`预览 ${img.key}`} className="relative block aspect-[4/3] w-full overflow-hidden bg-slate-100" onClick={() => setPreviewImage(img)}>{img.kind === "video" ? <VideoThumbnail url={img.url} /> : <><span className="absolute inset-0 flex items-center justify-center bg-[#e9eff1] text-[#91a8b3]"><ImageIcon size={24} /></span><img src={img.url} alt={img.key} className="relative h-full w-full object-cover" loading="lazy" onError={(event) => { event.currentTarget.style.visibility = "hidden"; }} /></>}</button>
                    <div className="px-3 pt-3"><p className="truncate text-sm font-medium text-slate-800" title={img.key}>{img.key.split('/').pop()}</p><p className="mt-1 text-xs text-slate-500">{formatSize(img.size)} · {format(new Date(img.uploadedAt), "yyyy-MM-dd")}</p></div>
                    <div className="flex gap-1 px-2 pb-2 pt-3"><button type="button" onClick={() => showUsage(img)} className="flex h-9 items-center justify-center rounded-lg px-2 text-xs text-slate-600 hover:bg-slate-100">引用</button><button type="button" aria-label={`预览 ${img.key}`} title="预览" onClick={() => setPreviewImage(img)} className="flex h-9 flex-1 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100"><Eye size={16} /></button><button type="button" aria-label={`复制 ${img.key} 的链接`} title="复制链接" onClick={() => handleCopy(img.url)} className="flex h-9 flex-1 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100"><Copy size={16} /></button><button type="button" aria-label={`删除 ${img.key}`} title="删除文件" onClick={() => handleDelete(img.key)} className="flex h-9 flex-1 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-700"><Trash2 size={16} /></button></div></article>)}</div></section>)}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4"><p className="text-sm text-slate-500">第 {Math.min(page, groupedImages.pages)} / {groupedImages.pages} 页</p><div className="flex gap-2"><Button variant="outline" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>上一页</Button><Button variant="outline" disabled={page >= groupedImages.pages} onClick={() => setPage((current) => current + 1)}>下一页</Button></div></div>
                </div>)}
            {usageItem && <dialog ref={usageDialog} aria-label="素材引用" onClose={() => setUsageItem(null)} className="w-[calc(100%-2rem)] max-w-lg rounded-xl bg-white p-6 shadow-xl backdrop:bg-black/60"><div className="space-y-4"><div className="flex items-start justify-between gap-4"><div><h2 className="text-lg font-semibold">素材引用</h2><p className="mt-1 break-all text-sm text-slate-500">{usageItem.key}</p></div><Button variant="outline" onClick={() => setUsageItem(null)}>关闭</Button></div><p className="text-xs leading-5 text-slate-500">检查已保存文章的正文和封面，以及站内作品集视频。外部网站和未保存的本地草稿不在检查范围内。</p>{usageError ? <p role="alert" className="text-sm text-red-700">{usageError}</p> : !usage ? <p role="status" className="text-sm text-slate-600">正在检查…</p> : <div className="space-y-2 text-sm">{!usage.articles.length && !usage.works.length && <p>未发现站内引用。</p>}{usage.articles.map((article) => <p key={article.id}><span className="text-slate-500">文章 · {article.status === "published" ? "已发布" : article.status === "scheduled" ? "定时" : "草稿"}：</span><a className="text-[#294e6b] underline" href={`/admin/posts/${article.id}/edit`}>{article.title}</a></p>)}{usage.works.map((work) => <p key={work.title}><span className="text-slate-500">作品集：</span><a className="text-[#294e6b] underline" href={work.url} target="_blank" rel="noopener noreferrer">{work.title}</a></p>)}</div>}</div></dialog>}
            {previewImage && <dialog ref={previewDialog} aria-label="媒体预览" onClose={() => setPreviewImage(null)} className="max-h-[90vh] w-[calc(100%-2rem)] max-w-4xl overflow-y-auto rounded-xl bg-white p-0 shadow-xl backdrop:bg-black/60"><div><div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4"><div className="min-w-0"><h2 className="break-all text-base font-semibold">{previewImage.key}</h2><p className="mt-1 text-sm text-slate-500">{format(new Date(previewImage.uploadedAt), "yyyy-MM-dd HH:mm")} · {formatSize(previewImage.size)}</p></div><Button variant="outline" onClick={() => setPreviewImage(null)}>关闭</Button></div><div className="bg-slate-50 p-4">{previewImage.kind === "video" ? <video src={previewImage.url} controls playsInline preload="metadata" className="max-h-[60vh] w-full" /> : <img src={previewImage.url} alt={previewImage.key} className="max-h-[60vh] w-full object-contain" />}</div><div className="space-y-3 p-5"><p className="break-all text-sm text-slate-600">{window.location.origin + previewImage.url}</p><div className="flex gap-2"><Button variant="outline" onClick={() => handleCopy(previewImage.url)}>复制链接</Button><Button variant="outline" className="text-red-700" onClick={async () => { if (await handleDelete(previewImage.key)) setPreviewImage(null); }}>删除文件</Button></div>{notice && <p role="status" className="text-sm text-slate-600">{notice}</p>}</div></div></dialog>}
        </div>
    );
}
