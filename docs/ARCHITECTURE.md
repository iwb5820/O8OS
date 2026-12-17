# O8OS 知识库与部署 · V0.5

## 数据流

```text
local/inbox/ ── 手动清点 ── local/inventory.json （不上站）
          人工整理、确认出处与公开范围
content/taxonomy.json                分类与规范词
content/blocks/**/index.md           电路与可选 schematic.svg
content/components/*.json            器件类别或具体订货号
content/sources/*.json               书目及版次
content/resources/**/*.md            工程、资料和外部工具
       ↓
src/terms.js + records.js + catalog.js       校验与归一化
src/modules.js + resources.js + graph.js     汇总、正反向关联、检索摘要
       ↓
src/pages/ + generate.mjs                    HTML、JSON、Markdown、SVG、AI 索引
       ↓
dist/ → Cloudflare Workers 静态资源
```

每个实体独立建档。关联用命名空间和稳定短名解决同名冲突。一次构建建立邻接表，避免每个详情页遍历全库。引用页码属于关系。文献只在被公开记录引用后进入索引。一个模块只在指定已有计算器时显示参数面板。

## 浏览与数据

- / 是使用引导，/blocks/ 从 /knowledge/search.json 获得可公开摘要，在浏览器组合筛选，每页最多 24 条。详情最多直接显示 12 条关联，更多走 linked 筛选。/resources/ 每类预览 6 条。
- /knowledge/ 为领域入口。/knowledge/index.json 提供机器字典、节点、关系、器件和文献。/resources/index.json 保留旧字段。/agents/ 提供使用说明。
- 网址由文件短名派生。src/pages/[...artifact].js 输出静态文件。generate.mjs 现在是格式化函数，构建不再修改 public。tests/legacy/ 是旧版导出回归基准。不得把旧文件复制回 public 与新路由冲突。
- 数量级验证限内存中 1,000 个合成工程关联。生产站仍为静态构建，检索为浏览器线性筛选。大规模正文检索与分片待真实需求再选型。

## 环境

项目 D:\Workspace\O8OS，GitHub iwb5820/O8OS，SHA-256，Node 24，Astro。npm ci 安装，npm run dev 开发，npm test 与 npm run check:site 验证，npm run preview 预览。使用 PowerShell 7 运行 ./scripts/check-planning.ps1 检查文档与独立算例。

GitHub main 自动触发 Cloudflare Workers，构建 npm run build，部署 npx wrangler deploy --assets=./dist。wrangler.jsonc 保留 o8os、2026-12-10 和 ./dist。腾讯云注册域名，Cloudflare 接入。仅发布 dist。不要把原件或未获许可的文件放在 public、content 或 Git。开发文件访问和监听排除 local/。

参阅 [录入规范](TAXONOMY.md)、[管理选型](CMS.md)、[批量收件](LIBRARY.md)。
