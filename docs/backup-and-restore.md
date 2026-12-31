# 杨振博客：备份与恢复

## 日常备份

1. 后台「文章管理 → 导出全部文章」，保存 JSON。浏览器暂存的内容须先保存为后台草稿。
2. 「媒体管理 → 备份与恢复」，逐个下载全部 ZIP，核对浏览器下载记录和页面列出的未打包文件。建议用电脑，下载过程中不要更改媒体库。选择下载的原始 ZIP 可在本地校验并与当前媒体库比对，不点击确认不会写入。
3. 把同一次的 JSON、所有 ZIP 和未打包文件放在同一日期目录，另存一份到其他设备。这里是手动备份，部署网站不会自动备份。文件含草稿、素材，妥善保管，不要提交到 Git。

媒体包只含 R2 媒体库支持的图片和视频。单张图片最多 10 MiB，视频最多 80 MiB，每包最多 256 MiB 原文件、2000 个文件。超限项请到 Cloudflare R2 的 yangzhenblog-assets 桶，按原对象路径单独下载与恢复。外部图床需另存原件；public/ 下的封面等静态文件随网站代码备份。文章里只有链接。

## 恢复丢失的内容

- 先确认数据库和存储桶绑定正确、服务正常。超额或暂时不可用时不要回滚。先备份当前状态。
- 先在「媒体管理 → 备份与恢复」逐包选择原 ZIP，无需解压。核对待恢复清单再确认。校验覆盖文件字节，不能证明来源，请只用自己保存的包。相同路径一律跳过，即使内容不同；缺失项按原路径和媒体类型写回，上传时间会更新。部分失败可重选原包重试。
- 再从「文章管理 → 导入文章」选择 JSON，检查文件后确认。已有链接跳过，默认导入为草稿，确认图片和视频正常再发布。选择恢复原状态可能立即公开文章。单次导入最多 500 篇、5 MB。
- 如果只是误删素材，只恢复媒体即可。仅在需要恢复整个数据库（含账号、会话、发布记录等）时考虑以下步骤。

## Cloudflare D1 整库操作

项目 Wrangler 配置中的数据库名为 yangzhenblog-db，云端显示名称为 yangzhenblog。先核对 Cloudflare 账号、Pages 的 DB 绑定和数据库 ID。Time Travel 自动保留近期历史，Workers 免费版 7 天，付费版 30 天；它不包含 R2、外部资源和代码。

在项目根目录用 PowerShell 将整库 SQL 保存到仓库外的私密目录。包含账号和会话数据，切勿公开。只在数据库可用时操作。

~~~powershell
$stamp = Get-Date -Format yyyyMMdd-HHmmss
$backupDir = Join-Path $env:USERPROFILE "BlogBackups/$stamp"
New-Item -ItemType Directory -Path $backupDir -ErrorAction Stop
$sqlFile = Join-Path $backupDir 'blog.sql'
npx wrangler d1 export yangzhenblog-db --remote --output="$sqlFile"
~~~

确认导出成功后，先导入全新的隔离本地库，检查文章数量、最近的文章和关联关系。不要把整库 SQL 直接导入已有数据的线上库。

~~~powershell
$drillDir = Join-Path $backupDir 'drill'
npx wrangler d1 execute yangzhenblog-db --local --persist-to "$drillDir" --file="$sqlFile"
npx wrangler d1 execute yangzhenblog-db --local --persist-to "$drillDir" --command="SELECT COUNT(*) FROM posts; PRAGMA foreign_key_check;"
~~~

需要回到误操作之前时，在 Cloudflare 控制台进入对应 D1 数据库的 Time Travel，选择时间点并核对时区。也可以只读查询目标书签：

~~~powershell
$target = Read-Host '输入误操作之前的时间，ISO 8601 格式并带 +08:00 或 Z'
npx wrangler d1 time-travel info yangzhenblog-db --timestamp="$target"
~~~

**整库回滚会影响目标时刻之后的全部改动。** 暂停写入、备份现状、确认库和目标时间后，才在控制台确认恢复或执行 `npx wrangler d1 time-travel restore yangzhenblog-db --bookmark=<目标书签>`。保存返回的回退书签，核对后台账号、文章、分类、定时任务和媒体链接，再恢复写入。若超出保留期，可在新空库导入已验证的 SQL，核对数据后再安排切换绑定。

免费版按账号每天 500 万行读取，UTC 00:00（北京时间 08:00）重置。触及额度不等于数据丢失。请区分 D1 的最近 24 小时统计与 UTC 自然日。

官方参考：[Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/) · [配额](https://developers.cloudflare.com/d1/platform/limits/) · [计费](https://developers.cloudflare.com/d1/platform/pricing/) · [导入导出](https://developers.cloudflare.com/d1/best-practices/import-export-data/)

## 精选文章

文章编辑器勾选「设为精选文章」并保存后，该文会通过「精选」标签加入推荐。公开前台只展示已发布且到达发布时间的文章，首页和博客最多显示最新三篇。取消勾选并保存即可移出精选。精选标记随文章 JSON 中的标签一起导出和恢复，无需单独迁移数据库。
