import { LayoutDashboard, FileText, Images, BarChart3, Settings, LogOut, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "概览", icon: LayoutDashboard },
  { href: "/admin/posts", label: "文章管理", icon: FileText },
  { href: "/admin/images", label: "媒体管理", icon: Images },
  { href: "/admin/analytics", label: "数据分析", icon: BarChart3 },
  { href: "/admin/settings", label: "账号设置", icon: Settings },
];

export function Sidebar({ currentPath = "/admin" }: { currentPath?: string }) {
  return (
    <div className="flex h-full min-h-0 flex-col px-4 py-6">
      <a href="/admin" className="mb-11 flex items-center gap-3 px-2 text-[#202d39]">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#29465c] text-sm font-bold text-white">YZ</span>
        <span><span className="block text-[15px] font-semibold">杨振博客</span><span className="mt-0.5 block text-xs text-slate-500">创作工作室</span></span>
      </a>
      <nav aria-label="后台导航" className="space-y-1">
        {links.map(({ href, label, icon: Icon }) => {
          const active = href === "/admin" ? currentPath === href || currentPath === `${href}/` : currentPath === href || currentPath.startsWith(`${href}/`);
          return <a key={href} href={href} aria-current={active ? "page" : undefined} className={cn("flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700", active ? "bg-[#e9eff3] text-[#254b66]" : "text-slate-600 hover:bg-[#f2f5f6] hover:text-slate-900")}><Icon size={18} strokeWidth={1.8} aria-hidden="true" />{label}</a>;
        })}
      </nav>
      <div className="mt-auto space-y-1 border-t border-slate-200 pt-4">
        <a href="/" target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm text-slate-600 hover:bg-slate-100 hover:text-slate-900"><ExternalLink size={18} strokeWidth={1.8} aria-hidden="true" />查看博客</a>
        <form action="/api/auth/logout" method="POST"><button type="submit" className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm text-slate-600 hover:bg-slate-100 hover:text-slate-900"><LogOut size={18} strokeWidth={1.8} aria-hidden="true" />退出登录</button></form>
      </div>
    </div>
  );
}
