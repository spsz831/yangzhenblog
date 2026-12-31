---
name: 杨振博客
description: 暖白纸色与深青操作构成的个人创作工作室前台
colors:
  background: "hsl(55 23% 98%)"
  foreground: "hsl(183 28% 13%)"
  primary: "hsl(174 63% 24%)"
  primary-foreground: "hsl(0 0% 100%)"
  muted-foreground: "hsl(185 10% 36%)"
  accent: "hsl(165 24% 93%)"
  muted: "hsl(150 12% 95%)"
  border: "hsl(155 12% 86%)"
  card: "hsl(0 0% 100%)"
  popover: "hsl(0 0% 100%)"
  secondary-foreground: "hsl(222.2 47.4% 11.2%)"
  accent-foreground: "hsl(222.2 47.4% 11.2%)"
  dark-background: "hsl(185 24% 8%)"
  dark-foreground: "hsl(150 15% 93%)"
  dark-card: "hsl(186 20% 11%)"
  dark-primary: "hsl(168 48% 69%)"
  dark-primary-foreground: "hsl(180 40% 10%)"
  dark-muted-foreground: "hsl(169 10% 70%)"
  dark-accent: "hsl(175 24% 18%)"
  dark-muted: "hsl(175 16% 15%)"
  dark-border: "hsl(176 13% 23%)"
  dark-secondary-foreground: "hsl(210 40% 98%)"
  dark-accent-foreground: "hsl(210 40% 98%)"
typography:
  display:
    fontFamily: 'system-ui, "PingFang SC", "Microsoft YaHei", sans-serif'
    fontSize: "clamp(2.2rem, 4.1vw, 3.5rem)"
    fontWeight: 750
    lineHeight: 1.28
    letterSpacing: "-0.03em"
  headline:
    fontFamily: 'system-ui, "PingFang SC", "Microsoft YaHei", sans-serif'
    fontSize: "1.5rem"
    fontWeight: 700
    letterSpacing: "-0.02em"
  title:
    fontFamily: 'system-ui, "PingFang SC", "Microsoft YaHei", sans-serif'
    fontWeight: 650
    lineHeight: 1.5
  body:
    fontFamily: 'system-ui, "PingFang SC", "Microsoft YaHei", sans-serif'
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: 'system-ui, "PingFang SC", "Microsoft YaHei", sans-serif'
    fontSize: "0.875rem"
    lineHeight: "1.25rem"
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
  xl: "12px"
  2xl: "16px"
  full: "9999px"
spacing:
  "2": "0.5rem"
  "3": "0.75rem"
  "4": "1rem"
  "5": "1.25rem"
  "6": "1.5rem"
  "8": "2rem"
  "10": "2.5rem"
  "11": "2.75rem"
  "12": "3rem"
  "16": "4rem"
components:
  home-read:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.lg}"
    padding: "0 20px"
  button-outline:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    height: "2.5rem"
    padding: "8px 16px"
    typography: "{typography.label}"
  button-ghost:
    rounded: "{rounded.md}"
    textColor: "{colors.foreground}"
    typography: "{typography.label}"
  search-input:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    height: "2.5rem"
    padding: "8px 12px"
    typography: "{typography.label}"
  filter-chip:
    textColor: "{colors.muted-foreground}"
    rounded: "{rounded.full}"
    padding: "8px 16px"
    typography: "{typography.label}"
  filter-chip-selected:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.full}"
    padding: "8px 16px"
    typography: "{typography.label}"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.lg}"
    padding: "24px"
---

# Design System: 杨振博客

## Overview

**Creative North Star: "个人创作工作室"**

这是杨振博客公开前台的设计规范。暖白纸色、中文墨色与深青操作构成简洁、克制的创作空间，让文章、短片与实际项目承载个性。杨振在上海，以 AI 辅助开发和创作；现有头像与视频封面是可复用的身份和作品素材。

本规范从已实现的代码提取，适用于使用 PublicLayout 的公开页面。后台保留现有设计。首页的具体叙事与构图以 .impeccable/surfaces/src-pages-index-astro.md 为准；本文件记录跨页面可延续的视觉语言。

**Key Characteristics:**

- 暖白与墨色保持长文阅读的安静感，深青集中用于链接、选中与主要操作。
- 标题、留白和细线建立层次，首页列表与集合页卡片各司其职。
- 使用系统中文无衬线字体现实，保留明暗主题、键盘反馈与减少动态偏好。
- 文案简短直接，让布局说明内容关系。

提取来源：src/styles/site.css、src/styles/global.css、tailwind.config.mjs、PublicLayout、首页、文章、项目、作品集、Skill 页面及现有 UI 组件。数值以这些实现为准；本次未新增视觉 token 或交付图片。

## Colors

### Primary

**深青**对应 primary：用于首页姓名强调、主要阅读按钮、链接、分类选中、阅读进度和焦点。深色主题使用同一角色的浅青覆盖，操作文字切换为深色。primary-foreground 负责实心操作的文字。

### Neutral

**暖白纸色**对应 background，**中文墨色**对应 foreground。muted-foreground 用于日期、简介、数量与辅助导航；border 用于章节分隔、输入框与卡片边缘；muted 与 accent 是轻量状态底色。card 与 popover 在浅色前台继承全局白色，在深色前台共用 dark-card。

secondary 实际复用 muted，input 实际复用 border，ring 实际复用 primary，card-foreground 实际复用 foreground，因此不另建重复原色。secondary-foreground 与 accent-foreground 继续继承 global.css 的实际值，不能假定它们已改成前台墨色。局部点赞及复制反馈色不是前台主配色。

**The Semantic Theme Rule.** 新的公开页面沿用 .site 内的语义颜色及 .dark .site 覆盖；主题切换时同时切换背景、正文与操作前景。

## Typography

**Display Font / Body Font:** 系统无衬线字体栈；前台由 site.css 覆盖 font-sans。没有另行加载展示字体，现有 font-heading 类也没有独立字体定义。

### Hierarchy

- **Display:** 首页姓名标题使用 frontmatter 的流体字号、较重字重与紧字距。公开页面 h1 统一采用易读行高并允许长词折行。
- **Headline:** 首页区块标题采用 headline；在首页窄屏断点内缩小为 1.3rem。集合页沿用现有 text-3xl / text-4xl / text-5xl 响应式字号，文章标题字重较高。
- **Title:** 首页项目与短片标题采用 title 字重、行高，字号继承所在内容；卡片标题按页面实际使用 1.125rem、1.25rem 或 1.5rem。
- **Body:** 默认正文采用 body；首页简介为 1.125rem、行高 1.8，窄屏为 1.04rem，宽度上限 28em。文章使用现有 prose prose-stone 与 dark:prose-invert，正文与链接颜色由 .site 覆盖。
- **Label:** 导航、过滤项、搜索框和元信息采用较小字号。日期使用等宽数字；不添加额外字距或大写样式。

**The System Font Rule.** 延续现有中文系统字体与内容层级，不将未加载的字体名称当成现成品牌资产。

## Layout

公开导航、页脚及主要集合页采用居中的 max-w-6xl 容器（72rem）；作品集和 Skill 使用 max-w-5xl（64rem），文章正文使用 max-w-3xl（48rem）。容器水平内边距默认 1.25rem，在 sm 起为 2rem；Tailwind 容器的 2xl 上限配置为 1400px，独立于默认 2xl 响应式断点。

首页宽屏采用两列比例 1.28:1，列间距随视口从 36px 增至 104px，区块上下留白为 44px，首区另有 28px / 56px 留白。小于等于 840px 时变为单列，列间距 32px，区块上下留白 30px，近况左侧分隔线消失。小于等于 370px 时身份文字分两行。这个构图属于首页，不强制套用到每个页面。

全站复用 Tailwind 默认 sm / md / lg / xl / 2xl 响应式断点；导航在 md（768px）切换。集合页采用现有一至三列网格及 gap-4 / gap-5 / gap-6；筛选项和联系链接可自然换行。文章在 639px 以下允许长词折行、代码与表格水平滚动，媒体不超出容器。

## Elevation & Depth

首页主体依靠细线、留白与文字层级组织内容，没有整体浮起的卡片阴影。集合页和作品媒体沿用轻阴影，部分可点击卡片悬停时提升一级。移动导航浮层使用更明确的阴影，粘性页头使用半透明背景与模糊。不要把首页的平面结构误写成全站禁止阴影。

### Shadow Vocabulary

- **轻卡片 / 媒体：**现有 shadow-sm（0 1px 2px 0 rgb(0 0 0 / 0.05)）。
- **卡片悬停：**现有 shadow-md（0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)）。
- **移动导航：**现有 shadow-lg（0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)）。

**The Content Depth Rule.** 用细线和间距完成章节组织；仅在现有卡片、媒体和浮层语境中沿用对应阴影。

## Shapes

通用控件使用 md 圆角，基础卡片和首页主要按钮使用 lg 圆角；目录和移动菜单使用 xl，Skill 卡片与较大媒体使用 2xl，头像和筛选项使用 full。这些形状来自现有圆角尺度，不构成统一放大的卡片规范。

边框通常为 1px 语义 border；封面和视频容器裁切在圆角内。首页短片缩略图保持 16:9 与 object-fit: cover；实际播放器使用 object-contain，保持原片比例。头像沿用 public/avatar.jpg，视频封面沿用 public/videos 下现有文件。

## Components

### Buttons

首页“阅读博客”使用实心深青、对比前景、lg 圆角与至少 44px 的点击高度；窄屏水平内边距由 20px 缩至 14px。悬停保留前景，整体透明度为 .9。相邻动作是文字链接。

公共 UI 按钮沿用现有 default / outline / secondary / ghost / link / destructive 变体 API，公开页面以 outline 分页和文章操作、ghost 主题切换为常见用法。outline 默认高度 40px，小号 36px，大号 44px；页头图标按钮实际覆盖为 44px 见方。禁止仅因组件库存在某个变体就把它扩展成新的品牌角色。

### Inputs / Fields

文章搜索框使用 40px 高度、md 圆角、语义输入边框与页面背景。通用内边距为 12px / 8px；搜索场景为图标保留左侧空间，并在 md 起使用 300px 宽度。占位文字使用 muted-foreground；禁用态透明度 .5。

### Chips

分类筛选为胶囊：未选中保留细边框与安静文字，悬停使用 accent；选中使用 primary 实底及 primary-foreground，并提供 aria-current。文章分类通常使用 16px / 8px 内边距，Skill 分类实际为 12px / 8px；来源筛选另沿用较紧的次级底色样式。标签 Badge 保留更紧凑的字号和间距，不与过滤操作混用。

### Cards / Containers

通用 Card 使用 lg 圆角、语义 card 底色、细边框和轻阴影，头部与内容区域常用 24px 内边距。文章列表卡片悬停有轻微 1.01 缩放和阴影变化，项目卡片悬停边缘变为半透明 primary。Skill 和作品媒体沿用各自现有的大圆角与边框，不强行统一为首页条目。

### Navigation

导航顺序固定为首页 / 博客 / 项目 / 作品集 / Skill / 关于。当前页面通过 aria-current、深青和下划线表达；桌面采用紧凑横排，移动端采用原生 details 菜单。页头高度 64px；向下滚动时收起，回到顶部、向上滚动、菜单打开或页头持有焦点时保持可见。移动菜单支持 Escape 关闭并恢复焦点、点击或焦点移到菜单外关闭。

### Editorial Rows

首页文章条目以日期与标题组成一行，日期安静且固定宽度行为，条目间以细线分隔；项目与原创 Skill 采用标题、外链箭头和简短说明。短片条目由原有 16:9 封面、标题和时长组成；封面只在悬停时轻微放大，文案不额外堆叠辅助标签。

### Focus & Motion

公开前台的通用可见焦点使用 primary 轮廓（2px、偏移 3px）；现有 UI 组件还保留各自 ring 表达。首页链接颜色与透明度过渡为 .18s，区块箭头位移 3px，封面缩放为 1.05 / .25s；页头收起为 300ms。prefers-reduced-motion: reduce 在 .site 下将过渡和动画时长归零。

文章图片查看器支持点击、Enter 和空格打开，关闭后焦点返回图片；实际视频继续使用原生 controls、playsinline 与 preload="none"。

## Do's and Don'ts

### Do:

- **Do** 复用 .site 的语义颜色、系统中文字体和既有响应式规则。
- **Do** 先用标题、留白与分隔线说明内容关系，再选择现有卡片模式。
- **Do** 保留浅色和深色主题、可见焦点、长内容折行与减少动态偏好。
- **Do** 使用杨振现有头像、文章封面和视频封面，并保持媒体原始比例。
- **Do** 保持文案简短直接，让作品和文章本身提供细节。

### Don't:

- **Don't** 把公开前台的新视觉规则套用到后台。
- **Don't** 引入未加载的字体、未实现的色阶或额外装饰性图片作为现有规范。
- **Don't** 把首页两列构图、全站集合页卡片或局部反馈色强制扩展为每个页面的统一方案。
- **Don't** 删除当前导航状态、键盘反馈或移动端内容换行来换取更整齐的静态画面。
