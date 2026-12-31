from pathlib import Path
from bs4 import BeautifulSoup
from urllib.parse import urlsplit,urlunsplit,parse_qsl,urlencode,unquote
from collections import Counter
import json,re,hashlib
import argparse
parser=argparse.ArgumentParser(description='从用户的 HTML 工具表生成静态工具数据，需要 beautifulsoup4。')
parser.add_argument('source',type=Path)
args=parser.parse_args()
src=args.source
root=Path(__file__).resolve().parents[1]
soup=BeautifulSoup(src.read_text(encoding='utf-8'),'html.parser')
section_map={'视频创作工具':'video','图片创作工具':'design','音频与音乐创作工具':'music','文字、文案与提示词创作工具':'writing','设计素材与视觉资产工具':'assets','流程图、图表与演示文稿工具':'dataviz','常用工具与效率助手':'office','AI 编程与开发':'coding','AI 聊天与大模型':'chat','Skill、MCP 与 Agent 生态':'agents','自媒体发布与运营':'publishing'}
tracking={'pli','utm_source','utm_medium','utm_campaign','invitecode','invite_code','sid','via','enter_from','screen_status','ref','sdid','mv','ext_offer','referralcode','referrer','origin','source','tab','activetab','showpreview','showassistant','fullscreenapplet'}
def clean_url(raw):
 p=urlsplit(raw.strip());host=(p.hostname or '').lower();path=p.path
 if host=='aistudio.google.com' and '/drive/' in path:path='/'
 if host=='bloome.im' and path.startswith('/chat/'):path='/chat'
 if host=='ask.feishu.cn' and '/shared-space/' in path:path='/'
 if host=='platform.xiaomimimo.com' and '/balance' in path:path='/'
 if host=='shadowban.yuzurisa.com':path='/'
 return urlunsplit((p.scheme,p.netloc,path,urlencode([(k,v) for k,v in parse_qsl(p.query) if k.lower() not in tracking]),p.fragment))
def identity(raw):
 p=urlsplit(raw);host=(p.hostname or '').lower().removeprefix('www.');path=unquote(p.path).rstrip('/')
 if host=='github.com':
  path=re.sub(r'/(tree|blob)/(main|master)(?:/README(?:[._-][\w-]+)?\.md)?$','',path,flags=re.I).lower()
 return host+path+('?' + p.query if p.query else '')
# These are the same tool's alternate entry pages, not separate projects.
aliases={
 'labs.google/fx/zh/tools/whisk/project':'labs.google/fx/zh/tools/whisk',
 'krea.ai/app':'krea.ai',
 'md.doocs.org':'md.doocs.org',
 'zh.freepik.com/图标集':'zh.freepik.com/圖標集',
 'markcut.com/zh/gemini':'markcut.com/zh',
 'browseract.com/reception/workflow-list':'browseract.com',
}
records=[]
for table in soup.select('table'):
 title=re.sub(r'\s+\d+$','',table.find_previous('h2').get_text(' ',strip=True));category=section_map[title]
 for row in table.select('tbody tr'):
  c=row.find_all(['td','th'],recursive=False);a=c[1].find('a');assert a
  name=a.get_text(' ',strip=True);url=clean_url(a['href']);p=urlsplit(url);host=p.hostname or '';sub=c[3].get_text(' ',strip=True);desc=c[5].get_text(' ',strip=True)
  cat=category
  if cat=='writing' and sub.startswith('提示词'):cat='prompts'
  if cat=='assets' and sub=='设计与图片工具':cat='design'
  if cat=='office' and sub=='开发与代码工具':cat='coding'
  if cat=='office' and sub=='搜索与查询':cat='research'
  if cat=='office' and sub=='自媒体发布与素材':cat='publishing'
  if cat=='publishing' and sub=='知识库与学习资源':cat='agents' if re.search(r'Hermes|Skills|Agent',name,re.I) else 'research'
  if 'archify' in url:cat='dataviz';sub='数据图表与可视化'
  if 'banana-slides' in url:cat='dataviz';sub='AI 演示文稿 / PPT'
  if host in ('trickle.so',):cat='coding';sub='AI 应用生成平台'
  if host=='imini.com':cat='agents';sub='Agent 框架与工具'
  if host=='www.bazi-ai.com':cat='bazi';sub='八字分析'
  if cat=='design' and sub in ('视频剪辑与编辑','录屏工具','AI 视频生成平台'):sub='海报·封面·视觉设计' if 'CARD' in name else 'AI 生图与画布'
  if host=='unwatermark.ai':cat='video';sub='视频剪辑与编辑'
  if 'seedance-prompt-skill' in url:cat='video';sub='视频提示词'
  if 'xiaoer-wx-svg' in url or 'wenyan-mcp' in url:cat='writing';sub='公众号排版与合规'
  if 'wps-skills' in url or '/gws-docs' in url or 'pdf-compress' in url:cat='office';sub='文档与办公'
  if 'webapp-testing' in url or 'testing-strategies' in url or 'chrome-devtools-mcp' in url or 'dsh-game-studio' in url:cat='coding';sub='开发工具与代码审查'
  if 'exa-pool-mcp' in url:cat='research';sub='搜索与查询'
  if 'xiaohongshu-mcp' in url:cat='publishing';sub='内容抓取与整理'
  if 'modern-web-guidance' in url:cat='coding';sub='Web 开发指南'
  if host=='lklkai.cn':cat='design';sub='AI 生图与画布'
  if cat=='video' and sub=='AI 生图与画布':sub='AI 视频生成平台'
  if 'code-brand-film' in url:cat='video';sub='代码视频与动画'
  if 'Agent-Reach' in url:cat='research';sub='搜索与查询'
  if 'aihaoji.com' in host or 'listenhub.app' in host:cat='music';sub='转录与配音'
  if host=='mineru.net':cat='office';sub='格式转换与文档处理'
  if host=='card.3min.top':cat='design';sub='海报·封面·视觉设计'
  if 'download-comet' in url:cat='research';sub='浏览器与搜索'
  if host=='hermes-agent.nousresearch.com' and '/desktop' in url:cat='agents';sub='Agent 框架与工具'
  if host=='aistudio.google.com':cat='chat';sub='模型调试与开发'
  if host=='rockshot.qiaomu.ai':cat='video';sub='录屏工具'
  if host in ('barcode-maker.com','tinywow.com','www.lddgo.net','www.lzltool.cn'):cat='office';sub='实用小工具'
  if host=='n8n.io':cat='agents';sub='自动化工作流'
  if sub=='开源项目与 Agent Skill' and cat=='video':
   if re.search(r'tiktok-gen|digital-human',url,re.I):sub='数字人与口播'
   elif re.search(r'OpenMontage|Jellyfish|ViMax|ai-3d-director|Toonflow',url,re.I):sub='短剧与分镜'
   elif re.search(r'auto-editor|videocut|lecture-clipper|ffmpeg-skill',url,re.I):sub='剪辑与字幕'
   elif re.search(r'remotion|hyperframes|benjitaylor|video-shotcraft|muyang-flat|video-use|lemo-opuscar|explainer-video',url,re.I):sub='代码视频与动画'
   elif 'rea-video' in url:sub='视频分析与拆解'
   else:sub='视频工作流与自动化'
  if sub=='开源项目与 Agent Skill' and cat=='design':
   if re.search(r'watermark|upscayl',url,re.I):sub='图像修复与处理'
   elif re.search(r'openpencil',url,re.I):sub='矢量与界面设计'
   elif re.search(r'poster|Editable-Design|article-tools|baoyu-design',url,re.I):sub='海报与可编辑设计'
   else:sub='图像生成与编辑'
  if 'remotion-dev/skills' in url:name='Remotion Skills'
  if 'benjitaylor/skills' in url:name='benjitaylor / skills'
  if 'alexchan197611/ai_media_assistant' in url:name='ai_media_assistant'
  if 'Ceeon/videocut-skills' in url:name='videocut-skills（Ceeon）'
  kinds=[]
  text=name+' '+desc
  if host=='github.com':kinds.append('repo')
  if re.search(r'\bskill[s]?\b',text,re.I) or c[4].text.strip() in ('Skill','AI技能','Agent Skill','技能合集','AI生图·Agent Skill') or sub in ('Agent Skill','技能合集'):kinds.append('skill')
  if re.search(r'\bMCP\b',text,re.I) and not sub=='Skill 市场':kinds.append('mcp')
  if not kinds:kinds.append('web')
  if re.search(r'桌面|录屏软件|macOS|Windows 应用|本地笔记|启动器|系统增强|语音输入|跨平台划词',text,re.I):kinds.append('app')
  if sub in ('Skill 市场','提示词库与社区','技能合集','知识库与学习资源','图标与矢量素材','图片与视觉素材库','字体与版权资源','UI/UX 灵感参考') or '导航' in sub:kinds.append('resource')
  if host=='skills.sh' or host=='clawhub.ai' or ('lobehub.com' in host and '/skills/' in p.path):kinds=['skill']
  if host=='github.com':
   parts=p.path.strip('/').split('/');author=parts[0]
   if len(parts)==1:kinds=['resource']
   elif len(name)>65 or name.startswith(parts[0]+'/'):name=parts[0]+' / skills' if parts[1]=='skills' else parts[1]
  else:author=host.removeprefix('www.')
  name=re.sub(r'\s*-\s*GitHub$','',name,flags=re.I)
  desc=re.sub(r'[,，；;]?\s*[\d.]+[kKwW万]?\s*(?:stars|星标|星)(?:\s*MIT)?','',desc,flags=re.I)
  desc=re.sub(r'全球首个|中国领先的|领先的|最全的|最快|最佳|顶级|免费无限制|免费无限|永久免费|永久有效|免费\s*\d+\s*首/天','',desc)
  desc=re.sub(r'，?\s*(?:\d+[.+]?k?星|MIT/CC BY-NC 4.0|\d+K?\s*stars)','',desc,flags=re.I).strip(' ，,；;')
  if len(desc)>180:desc=desc[:177].rstrip('，,；;')+'…'
  records.append(dict(name=name,author=author,description=desc,category=cat,source='others',url=url,subcategory=sub,kinds=list(dict.fromkeys(kinds))))
merged={};duplicates=[]
for row in records:
 key=identity(row['url']);key=aliases.get(key,key)
 if key in merged:
  duplicates.append(dict(name=row['name'],mergedInto=merged[key]['name']))
  continue
 merged[key]=row
out=root/'src/data/bookmark-tools.json';out.parent.mkdir(exist_ok=True)
out.write_text(json.dumps(list(merged.values()),ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps({'sourceRows':len(records),'importedRecords':len(merged),'mergedAliases':duplicates,'categories':Counter(r['category'] for r in merged.values()),'sourceSha256':hashlib.sha256(src.read_bytes()).hexdigest()},ensure_ascii=False,indent=2))
