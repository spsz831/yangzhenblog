import bookmarkTools from "@/data/bookmark-tools.json";

export const skillCategories = [
  { slug: "video", name: "视频创作" },
  { slug: "music", name: "音乐与音频" },
  { slug: "coding", name: "AI 编程" },
  { slug: "design", name: "图像与设计" },
  { slug: "assets", name: "设计素材" },
  { slug: "dataviz", name: "图表与演示" },
  { slug: "writing", name: "写作与内容" },
  { slug: "prompts", name: "提示词" },
  { slug: "office", name: "办公效率" },
  { slug: "research", name: "搜索与研究" },
  { slug: "chat", name: "AI 对话与模型" },
  { slug: "agents", name: "Agent 与技能生态" },
  { slug: "publishing", name: "自媒体运营" },
  { slug: "bazi", name: "八字命理" },
  { slug: "other", name: "其他" },
] as const;

export type SkillCategorySlug = (typeof skillCategories)[number]["slug"];
export type SkillSource = "mine" | "others";
export const skillKinds = [
  { slug: "skill", name: "Skill" },
  { slug: "mcp", name: "MCP" },
  { slug: "repo", name: "GitHub 项目" },
  { slug: "web", name: "在线工具" },
  { slug: "app", name: "应用软件" },
  { slug: "resource", name: "资源与教程" },
] as const;
export type SkillKind = (typeof skillKinds)[number]["slug"];
export interface Skill {
  name: string;
  displayName?: string;
  author: string;
  description: string;
  category: SkillCategorySlug;
  source: SkillSource;
  url: string;
  linkLabel?: string;
  toolType?: string;
  subcategory: string;
  kinds: SkillKind[];
}

const curatedSkills: Array<{
  name: string;
  author: string;
  description: string;
  category: SkillCategorySlug;
  source: SkillSource;
  url: string;
  linkLabel?: string;
  toolType?: string;
}> = [
  {
    name: "ai-daily-digest",
    author: "杨振",
    description: "从预设 RSS 信息源收集、筛选和摘要 AI 新闻，生成 Markdown 日报或周报，并记录信息源状态。",
    category: "research",
    source: "mine",
    url: "https://github.com/spsz831/yz-skills/tree/main/skills/yang-ai-daily-digest",
  },
  {
    name: "ai-people-tracker",
    author: "杨振",
    description: "为个人 AI 人物追踪表整理新增人物的录入、生成和校验流程，依赖作者的追踪表与项目脚本。",
    category: "office",
    source: "mine",
    url: "https://github.com/spsz831/yz-skills/tree/main/skills/yang-ai-people-tracker",
  },
  {
    name: "anti-boring",
    author: "杨振",
    description: "检查文章和社交文案中重复、啰嗦或节奏拖沓的地方，针对影响阅读的内容做克制修改。",
    category: "writing",
    source: "mine",
    url: "https://github.com/spsz831/yz-skills/tree/main/skills/yang-anti-boring",
  },
  {
    name: "douban-movie-collector",
    author: "杨振",
    description: "根据豆瓣条目补全电影、电视剧的资料，查重并维护影视收藏表；当前流程依赖指定的个人表格。",
    category: "office",
    source: "mine",
    url: "https://github.com/spsz831/yz-skills/tree/main/skills/yang-douban-movie-collector",
  },
  {
    name: "fable",
    author: "杨振",
    description: "把抽象概念写成寓言故事，并在结尾解释故事细节与原概念之间的对应关系。",
    category: "writing",
    source: "mine",
    url: "https://github.com/spsz831/yz-skills/tree/main/skills/yang-fable",
  },
  {
    name: "maintain-bookmark-tables",
    author: "杨振",
    description: "整理 Excel 书签表，支持分类、查重、校验、浏览器书签导入和链接健康检查。",
    category: "office",
    source: "mine",
    url: "https://github.com/spsz831/yz-skills/tree/main/skills/yang-maintain-bookmark-tables",
  },
  {
    name: "product-research",
    author: "杨振",
    description: "按结构化流程开展产品调研，整理来源与证据，产出产品报告、评测文章和竞品分析。",
    category: "research",
    source: "mine",
    url: "https://github.com/spsz831/yz-skills/tree/main/skills/yang-product-research",
  },
  {
    name: "szxs-gzh",
    author: "杨振",
    description: "服务「四知先生」公众号日更，协助生成黄历文章初稿、人工校对后的定稿和双人播客逐字稿。",
    category: "writing",
    source: "mine",
    url: "https://github.com/spsz831/yz-skills/tree/main/skills/yang-szxs-gzh",
  },
  {
    name: "x-spsz",
    author: "杨振",
    description: "围绕 HomeServer、NAS 和本地 AI，策划 X 与 Threads 系列选题、双平台文案及配图方案。",
    category: "writing",
    source: "mine",
    url: "https://github.com/spsz831/yz-skills/tree/main/skills/yang-x-spsz",
  },
  {
    name: "yang-cover",
    author: "杨振",
    description: "结合 AI杨侦探的卡通角色素材，为公众号文章设计横版与方形封面，需要配合图像生成工具。",
    category: "design",
    source: "mine",
    url: "https://github.com/spsz831/yz-skills/tree/main/skills/yang-cover",
  },
  {
    name: "zhen-fmt",
    author: "杨振",
    description: "围绕固定人物参考图生成日系氛围插画或生图提示词，支持调整场景、服装和情绪；默认依赖个人参考图。",
    category: "design",
    source: "mine",
    url: "https://github.com/spsz831/yz-skills/tree/main/skills/yang-zhen-fmt",
  },
  {
    name: "Archify",
    author: "tt-a1i",
    description: "让 AI 将代码仓库、系统设计或工作流程整理成交互式图表与独立 HTML 说明页，支持架构、时序、数据流、ER 图等。",
    category: "dataviz",
    source: "others",
    url: "https://github.com/tt-a1i/archify",
  },
  {
    name: "Modern Web Guidance",
    author: "Chrome、Edge、Firefox 与 MDN 团队",
    description: "为编程助手提供现代 Web 最佳实践与浏览器兼容指南，覆盖 262 项 Web 特性、性能和无障碍；可检索指南并扫描代码中的过时写法。",
    category: "coding",
    source: "others",
    url: "https://github.com/GoogleChrome/modern-web-guidance",
  },
  {
    name: "Dembrandt",
    author: "dembrandt",
    description: "从参考网站提取颜色、字体、间距与组件样式，导出设计规范，辅助 AI 开发风格一致的网页。",
    category: "coding",
    source: "others",
    toolType: "CLI / MCP",
    url: "https://github.com/dembrandt/dembrandt",
  },
  {
    name: "Craft Anything",
    author: "storytold",
    description: "分析网站、桌面应用与游戏的界面和行为，辅助编程助手重建功能与交互。目前处于早期开发阶段。",
    category: "coding",
    source: "others",
    toolType: "桌面应用 / CLI / MCP",
    url: "https://github.com/storytold/craft-anything",
  },
  {
    name: "AI Website Cloner Template",
    author: "JCodesMore",
    description: "为编程助手提供网站参考与实现流程，涵盖页面分析、响应式布局、交互还原和截图对比。",
    category: "coding",
    source: "others",
    toolType: "Skill / 项目模板",
    url: "https://github.com/JCodesMore/ai-website-cloner-template",
  },
  {
    name: "Open Lovable",
    author: "firecrawl",
    description: "通过对话和参考网址生成可编辑的 React 网站，结合网页抓取、模型与代码沙箱提供运行预览。",
    category: "coding",
    source: "others",
    toolType: "Web 应用",
    url: "https://github.com/firecrawl/open-lovable",
  },
  {
    name: "editable-design",
    author: "yejy53",
    description: "制作可编辑的海报、信息图和营销视觉，文字、版式与图片保持独立图层，支持 HTML、PNG、可视化编辑器和图层拆解。",
    category: "design",
    source: "others",
    url: "https://github.com/yejy53/Editable-Design/tree/main/skills/editable-design",
  },
  {
    name: "handraw-style",
    author: "yang0",
    description: "手绘与视觉风格提示词库，结合画风、排版和配色生成中英双语生图提示词，适用于封面、插画、信息图和电商图。",
    category: "design",
    source: "others",
    url: "https://github.com/yang0/handraw-style",
  },
  {
    name: "Motion Skill",
    author: "derek-zhuolin",
    description: "面向不想出镜的创作者，用文稿或录音配合 Codex 与 Remotion 编排视频，支持真实素材、字幕和可编辑工程。",
    category: "video",
    source: "others",
    url: "https://github.com/derek-zhuolin/motion-skill",
  },
  {
    name: "Lemo-Opuscar",
    author: "Lemomo",
    description: "提供 99 种代码制片风格，让 AI 编程助手按主题制作动画短片，也支持定制和保存自己的风格。",
    category: "video",
    source: "others",
    url: "https://github.com/lemomo-ai/lemo-opuscar",
  },
  {
    name: "code-brand-film",
    author: "nutllwhy",
    description: "用 HTML 和 GSAP 编排画面，通过 HyperFrames 渲染，并用 Python 合成配乐，制作 15 秒品牌宣传片。",
    category: "video",
    source: "others",
    url: "https://github.com/nutllwhy/code-brand-film",
  },
  {
    name: "rea-video",
    author: "JuneYaooo",
    description: "逐镜头分析视频，判断实拍、AI 生成或代码制作，并输出拆解报告与复刻方案；项目本身不生成成片。",
    category: "video",
    source: "others",
    url: "https://github.com/JuneYaooo/rea-video",
  },
  {
    name: "ACE-Step 1.5",
    author: "ace-step",
    description: "ACE Studio 与阶跃星辰（StepFun）共同主导的开源 AI 音乐生成项目，支持本地生成与音频创作。",
    category: "music",
    source: "others",
    url: "https://github.com/ace-step/ACE-Step-1.5",
  },
  {
    name: "VoiceStudio",
    author: "debpalash",
    description: "本地运行的 AI 语音工作室，支持声音克隆与设计、视频配音、语音转录和有声书制作。",
    category: "music",
    source: "others",
    url: "https://github.com/debpalash/VoiceStudio",
  },
  {
    name: "赛博算命 Skill",
    author: "jinchenma94",
    description: "通过交互收集出生信息，自动排出四柱、大运与流年，并结合传统典籍辅助八字分析；供传统文化学习与娱乐参考。",
    category: "bazi",
    source: "others",
    url: "https://github.com/jinchenma94/bazi-skill",
  },
  {
    name: "baoyu-design",
    author: "JimLiu 宝玉",
    description: "用 AI Agent 制作网页 UI、交互原型、落地页、演示稿和设计系统，主要以可预览、可编辑的 HTML 交付。",
    category: "design",
    source: "others",
    url: "https://github.com/JimLiu/baoyu-design",
  },
  {
    name: "Impeccable",
    author: "pbakaus",
    description: "为 AI 编程助手提供界面设计指令、UX 评审和质量审计，帮助打磨页面并检查无障碍与响应式体验。",
    category: "design",
    source: "others",
    url: "https://github.com/pbakaus/impeccable",
  },
  {
    name: "qiaomu-codex-imagegen",
    author: "joeseesun",
    description: "通过 MCP、CLI 和 Agent Skill 调用 Codex 生图，制作视频封面、小红书配图、海报，也支持参考图改图。",
    category: "design",
    source: "others",
    url: "https://github.com/joeseesun/qiaomu-codex-imagegen",
  },
  {
    name: "vane-gpt-image-skills",
    author: "韦恩 Vane",
    description: "GPT Image 生图 Skill 合集，包含照片转动态表情包、电影海报设计和书籍电影感海报玩法。",
    category: "design",
    source: "others",
    url: "https://github.com/VaneAi888/vane-gpt-image-skills",
  },
  {
    name: "Agent-Reach",
    author: "Panniantong",
    description: "为 AI Agent 扩展多平台搜索与内容读取能力，支持 GitHub、B 站、YouTube、小红书等来源。",
    category: "research",
    source: "others",
    url: "https://github.com/Panniantong/Agent-Reach",
  },
  {
    name: "Minicharts",
    author: "April Zhu",
    description: "把 CSV、Excel 或输入数字绘制成按比例的手绘插画风图表，适合文章、社交内容和演示。",
    category: "dataviz",
    source: "others",
    url: "https://april-zhu.com/minicharts",
    linkLabel: "访问官网与下载资源 ↗",
  },
];

const defaultSubcategories: Record<SkillCategorySlug, string> = {
  video: "代码视频与动画", music: "开源语音与音乐模型", coding: "开发工具与代码审查",
  design: "设计技能与工具", assets: "设计素材", dataviz: "数据图表与可视化",
  writing: "写作技能", prompts: "提示词库与社区", office: "文档与办公",
  research: "搜索与查询", chat: "AI 对话助手", agents: "Agent 框架与工具",
  publishing: "内容抓取与整理", bazi: "八字分析", other: "其他工具",
};

// 展示名称与项目原名分开，保留案例关联和仓库搜索的稳定性。
const displayNames: Record<string, string> = {
  "ai-daily-digest": "AI 日报与周报整理",
  "ai-people-tracker": "AI 人物追踪表管理",
  "anti-boring": "文章精简与节奏优化",
  "douban-movie-collector": "豆瓣影视收藏整理",
  fable: "寓言故事创作",
  "maintain-bookmark-tables": "书签分类与查重",
  "product-research": "产品调研与竞品分析",
  "szxs-gzh": "四知先生公众号写作",
  "x-spsz": "X 与 Threads 内容策划",
  "yang-cover": "AI 杨侦探公众号封面",
  "zhen-fmt": "人物日系氛围插画",
  Archify: "代码架构与流程可视化",
  "Modern Web Guidance": "现代 Web 开发指南",
  Dembrandt: "网站设计规范提取",
  "Craft Anything": "应用界面与交互重建",
  "AI Website Cloner Template": "网站复刻开发模板",
  "Open Lovable": "对话式网站生成",
  "editable-design": "可编辑海报与版式设计",
  "handraw-style": "手绘风格提示词库",
  "Motion Skill": "文稿与录音转视频",
  "Lemo-Opuscar": "多风格代码动画短片",
  "code-brand-film": "品牌宣传片代码制作",
  "rea-video": "视频镜头拆解与分析",
  "ACE-Step 1.5": "ACE-Step 开源音乐生成",
  VoiceStudio: "AI 语音与配音工作室",
  "baoyu-design": "宝玉网页与原型设计",
  Impeccable: "网页设计评审与打磨",
  "qiaomu-codex-imagegen": "乔木 Codex 生图与改图",
  "vane-gpt-image-skills": "韦恩 GPT Image 创意生图",
  "Agent-Reach": "Agent 多平台搜索与阅读",
  Minicharts: "手绘插画风数据图表",
};

// Keep separate skills within a repository, while merging root and README entry pages.
export function toolIdentity(raw: string): string {
  const url = new URL(raw);
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  let path = decodeURIComponent(url.pathname).replace(/\/+$/, "");
  if (host === "github.com") {
    path = path.toLowerCase().replace(/\/(?:tree|blob)\/(?:main|master)(?:\/readme(?:[._-][\w-]+)?\.md)?$/, "");
    if (path === "/yejy53/editable-design/tree/main/skills/editable-design") path = "/yejy53/editable-design";
  }
  return `${host}${path}${url.search}`;
}

const importedSkills: Skill[] = bookmarkTools.map((tool) => ({
  ...tool,
  category: tool.category as SkillCategorySlug,
  source: "others",
  kinds: tool.kinds as SkillKind[],
  linkLabel: tool.kinds.includes("repo") ? "查看 GitHub 项目 ↗" : "访问资源 ↗",
}));
const importedByUrl = new Map(importedSkills.map((tool) => [toolIdentity(tool.url), tool]));
const appProjects = new Set(["VoiceStudio"]);
const repositoryProjects = new Set(["ACE-Step 1.5", "Agent-Reach", "Craft Anything", "Open Lovable", "Dembrandt"]);
const explicitKinds: Record<string, SkillKind[]> = {
  Dembrandt: ["repo", "mcp"], "Craft Anything": ["repo", "app", "mcp"],
  "Open Lovable": ["repo", "web"], "AI Website Cloner Template": ["skill", "repo"],
  Minicharts: ["skill", "web"],
};

const curated: Skill[] = curatedSkills.map((tool) => {
  const imported = importedByUrl.get(toolIdentity(tool.url));
  const kinds: SkillKind[] = explicitKinds[tool.name] ?? (tool.source === "mine"
    ? ["skill", "repo"]
    : appProjects.has(tool.name) ? ["repo", "app"]
    : repositoryProjects.has(tool.name) ? ["repo"] : ["skill", "repo"]);
  return { ...tool, subcategory: imported?.subcategory ?? defaultSubcategories[tool.category], kinds };
});
const curatedUrls = new Set(curated.map((tool) => toolIdentity(tool.url)));
export const skills: Skill[] = [...curated, ...importedSkills.filter((tool) => !curatedUrls.has(toolIdentity(tool.url)))]
  .map(tool => ({ ...tool, displayName: displayNames[tool.name] }));
