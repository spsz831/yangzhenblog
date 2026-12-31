import { portfolioVideos, featuredPortfolioVideo } from './portfolio-videos';
import { skills } from './skills';
import { wechatArticles, externalVideos } from './portfolio-content';

export type WorkCase = {
  slug: string;
  title: string;
  category: '项目' | '视频' | '新媒体' | 'Skill';
  summary: string;
  role: string;
  image?: string;
  video?: string;
  sections: { title: string; paragraphs?: string[]; points?: string[]; example?: string }[];
  links: { label: string; url: string }[];
};

const videoNotes: Record<string, { brief: string; focus: string[] }> = {
  'iphone-duo': {
    brief: '以 iPhone Duo 概念为主题，用 15 秒呈现一个产品短片的想法。',
    focus: ['把产品概念压缩为短时长的视觉表达。', '用成片呈现画面、文字与节奏之间的关系。'],
  },
  'luckin-morning': {
    brief: '从早晨喝咖啡的生活场景出发，制作一支瑞幸咖啡创意短片。',
    focus: ['围绕“早晨，先有一杯”建立清晰的场景。', '保持咖啡主体在竖屏画面中的辨识度。'],
  },
  'nba-opener': {
    brief: '围绕雷霆对阵马刺的 NBA 揭幕战，完成一分钟的体育题材创作实验。',
    focus: ['在一分钟内组织比赛主题与画面节奏。', '尝试体育题材的短视频表达。'],
  },
};

export const workCases: WorkCase[] = [
  {
    slug: 'agentdock', title: 'AgentDock · 让 AI 编程环境可以迁移', category: '项目',
    summary: '从一份环境清单开始，把 AI 编程工具的配置诊断、打包、校验与恢复串成可检查的流程。',
    role: '个人开发项目，借助 AI 进行实现与迭代。',
    sections: [
      { title: '为什么做', paragraphs: ['Claude Code、Codex 等工具的 MCP、Skill 和配置分散在不同位置。换机器或重新配置时，手动整理容易遗漏，也容易把登录信息混进分享包。AgentDock 围绕这个具体问题开发。'] },
      { title: '怎样使用', points: ['先扫描现有环境，生成资产清单与诊断报告。', '把要迁移的配置打包，校验包中内容是否完整。', '在写入目标环境前预览恢复计划，再执行恢复。', '通过快照与差异查看，了解配置发生了什么变化。'] },
      { title: '目前可以看到的成果', paragraphs: ['项目已经提供 GitHub 源码、独立介绍页和 npm 包。仓库记录了 Windows 环境的扫描、打包、临时目录还原与重复安装验证，具体支持范围和版本以仓库说明为准。'] },
      { title: '使用边界', paragraphs: ['配置恢复不等于所有工具和 MCP 服务都已连接成功。工具会尝试识别敏感值，但分享迁移包前仍应人工检查。首次体验建议先生成报告，在临时目录演练。'] },
    ],
    links: [
      { label: '项目介绍', url: 'https://spsz831.github.io/AgentDock/' },
      { label: 'GitHub 源码', url: 'https://github.com/spsz831/AgentDock' },
      { label: 'npm 包', url: 'https://www.npmjs.com/package/agentdock-cli' },
    ],
  },
  {
    slug: 'blog-system', title: '把个人博客做成日常创作工作台', category: '项目',
    summary: '在同一个网站里写文章、整理素材，展示视频、项目与原创 Skill。',
    role: '个人网站建设与内容维护，借助 AI 辅助开发。',
    sections: [
      { title: '从写作需求出发', paragraphs: ['我希望发表文章时能直接上传图片和视频，保留草稿、预览排版，并把已经完成的作品放在长期可访问的位置。这个博客就是围绕日常写作逐步做起来的。'] },
      { title: '已经形成的工作流程', points: ['在后台编辑 Markdown，预览文章，再保存草稿或发布。', '在媒体库上传和查找图片、视频，复制到正文中使用。', '通过文章导出与素材备份，保留可恢复的内容。', '在前台按分类浏览文章、查看短片和原创工具。'] },
      { title: '迭代中学到的事', paragraphs: ['移动端长文、竖屏视频、文章链接冲突和数据库读取量，都来自真实使用中的问题。每次迭代都围绕一个具体障碍改进，再做本地与线上检查。'] },
    ],
    links: [{ label: '浏览博客', url: '/posts' }, { label: 'GitHub 源码', url: 'https://github.com/spsz831/yangzhenblog' }],
  },
  {
    slug: 'hengwen-an', title: featuredPortfolioVideo.title, category: '视频',
    summary: '第一部 AI 漫剧短片，围绕清河镇的一段旧事，尝试从故事想法走到完整成片。',
    role: '个人 AI 漫剧创作实践。', image: '/videos/hengwen-an-poster.jpg', video: featuredPortfolioVideo.src,
    sections: [
      { title: '作品想法', paragraphs: ['以鉴画师收徒为故事入口，用短片完成一次叙事尝试。这部作品是我开始探索 AI 漫剧的一次实践。'] },
      { title: '观看重点', points: ['人物、场景和对白怎样建立故事。', '多个镜头怎样连接成一个可观看的片段。', '从一个创意到完整视频的表达是否清楚。'] },
      { title: '作品状态', paragraphs: ['成片已发布，可在本页直接播放。这里保留作品与基本说明，后续可继续补充脚本、分镜和制作复盘。'] },
    ],
    links: [{ label: '打开视频文件', url: featuredPortfolioVideo.src }],
  },
  ...portfolioVideos.map(video => ({
    slug: video.id, title: video.title, category: '视频' as const,
    summary: videoNotes[video.id].brief, role: '个人 AI 短视频创作实验。', image: video.poster, video: video.src,
    sections: [
      { title: '创作想法', paragraphs: [videoNotes[video.id].brief] },
      { title: '表达重点', points: videoNotes[video.id].focus },
      { title: '成片', paragraphs: ['时长 ' + video.duration + '，可在本页播放完整视频。作品类型为个人概念与创作练习。'] },
    ],
    links: [{ label: '打开视频文件', url: video.src }],
  })),
  ...wechatArticles.map(group => ({
    slug: ({ '工友慧服务': 'gongyouhui', 'ARK元宇宙办公平台': 'ark', '上海北斗': 'beidou', '小镇中国栏目': 'town-china', '四知先生': 'sizhi' } as Record<string, string>)[group.account],
    title: group.account + ' · 内容作品选集', category: '新媒体' as const,
    summary: ({
      '工友慧服务': '围绕蓝领求职与就业议题，整理面向具体读者需求的公众号内容。',
      'ARK元宇宙办公平台': '围绕元宇宙办公产品，把平台能力、AI 与应用场景写成可阅读的内容。',
      '上海北斗': '企业资讯、活动报道与科技题材视频，展示同一主题在不同平台的内容表达。',
      '小镇中国栏目': '围绕栏目节目与地方文化，整理文旅、品牌和节目内容作品。',
      '四知先生': '从公众号文章到小红书内容，记录经济、历史与科技等题材的表达尝试。',
    } as Record<string, string>)[group.account],
    role: '过往内容作品，按发布账号归档。',
    sections: [
      { title: '内容方向', paragraphs: [({
        '工友慧服务': '从招工信息判断、就业与消费等议题切入，面向蓝领与求职读者组织内容。',
        'ARK元宇宙办公平台': '以产品发布、智能办公和客户应用场景为线索，让读者理解产品可以做什么。',
        '上海北斗': '围绕企业发展、机构来访、新能源与技术合作等事件，形成资讯和活动报道。',
        '小镇中国栏目': '结合栏目节目、地方文化与品牌故事，向读者介绍节目中的场景和主题。',
        '四知先生': '围绕经济现象、历史知识和科技成就，探索公众号长文与短视频的不同表达。',
      } as Record<string, string>)[group.account]] },
      { title: '代表作品', points: group.articles.map(article => article.title) },
      { title: '作品入口', paragraphs: ['下方保留原发布平台链接，可直接查看公开作品。'] },
    ],
    links: [...group.articles.map(article => ({ label: article.title, url: article.url })),
      ...externalVideos.filter(video => video.account === group.account).map(video => ({ label: video.platform + ' · ' + video.title, url: video.url }))],
  })),
];

const skillExamples = [
  { name: 'ai-daily-digest', slug: 'skill-ai-digest', title: 'AI 日报 · 从订阅源到可核查的摘要',
    summary: '把固定信息源里的新条目整理成中文日报，同时保留来源和信息源状态。',
    input: '请用 yang-ai-daily-digest 整理过去 24 小时的 AI 新闻，选 10 条，用中文输出，日期采用上海时区。',
    steps: ['读取技能内的信息源目录，获取指定时间范围内的 RSS 条目。', '去重、评分并整理摘要，保留原始链接。', '生成 Markdown 报告和信息源健康记录。'],
    output: '产出应包括日报文件、来源链接和健康记录。摘要依据 RSS 标题与描述，重要事实还需要打开原文核查。',
  },
  { name: 'anti-boring', slug: 'skill-anti-boring', title: '精简文稿 · 先找到读者失去兴趣的位置',
    summary: '把笼统的“帮我润色”拆成诊断与最小修改，保留作者原有表达。',
    input: '请用 yang-anti-boring，只找第一个流失点。原文：为了进一步提升效率，我们开展了一系列多方面的效率提升工作。',
    steps: ['先用陌生读者的视角阅读原文。', '指出第一个重复、抽象或拖慢节奏的位置及原因。', '作者确认后，再针对已指出的问题做最小修改。'],
    output: '技能先给出问题位置和原因，再按要求生成最小修改版。',
  },
  { name: 'product-research', slug: 'skill-product-research', title: '产品调研 · 让结论能够回到证据',
    summary: '把资料收集、来源核实和报告写作拆开，保留事实、推断与待确认项。',
    input: '请用 yang-product-research 调研一款 AI 视频产品，面向个人创作者，重点核实功能、价格与使用限制，附官方来源。',
    steps: ['先明确读者、目标问题与需要核实的范围。', '收集资料并记录来源、时间和相互冲突的信息。', '围绕读者问题组织报告，把未核实的内容明确列出。'],
    output: '交付可以是调研报告、产品评测或竞品对比。示例输入用于说明调用方式，运行后还需核对来源和结论。',
  },
];

for (const example of skillExamples) {
  const skill = skills.find(item => item.name === example.name)!;
  workCases.push({ slug: example.slug, title: example.title, category: 'Skill', summary: example.summary,
    role: '个人原创 Skill，使用示例依据公开技能文档整理。',
    sections: [
      { title: '适合什么情况', paragraphs: [example.summary] },
      { title: '示例输入', example: example.input },
      { title: '工作过程', points: example.steps },
      { title: '检查产出', paragraphs: [example.output] },
    ], links: [{ label: '查看 Skill 文档与源码', url: skill.url }],
  });
}

export const caseUrl = (slug: string) => '/portfolio/' + slug;
export const caseForSkill: Record<string, string> = {
  'ai-daily-digest': 'skill-ai-digest', 'anti-boring': 'skill-anti-boring', 'product-research': 'skill-product-research',
};
export const galleryImages = [
  { src: '/videos/hengwen-an-poster.jpg', title: '鉴画师收下新徒', caption: 'AI 漫剧封面', caseSlug: 'hengwen-an', width: 720, height: 1280 },
  ...portfolioVideos.map(video => ({ src: video.poster, title: video.title, caption: '视频封面', caseSlug: video.id,
    width: video.id === 'luckin-morning' ? 900 : 1200, height: video.id === 'luckin-morning' ? 1600 : 676 })),
];
