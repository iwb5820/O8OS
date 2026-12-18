# O8OS 知识库与部署 · V0.5

## 数据流

```text
local/inbox/ ── 手动清点 ── local/inventory.json （不上站）
          人工整理、确认出处与公开范围
content/taxonomy.json                分类与规范词
content/boards/*.json               评估板、配套文献、关联器件、原厂栏目
content/designs/*.json              原厂设计目录与分组，按链接去重
content/blocks/**/index.md           电路与可选 schematic.svg
content/components/*.json            器件类别或具体订货号
content/pdfs/*.json                  公开标题和原厂直链
content/sources/*.json               书目及版次
content/resources/**/*.md            工程、资料和外部工具
       ↓
src/data/terms.js + records.js + catalog.js    校验与归一化
src/data/modules.js + resources.js + graph.js  汇总、正反向关联、检索摘要
       ↓
src/pages/ + src/data/exports.js               HTML、JSON、Markdown、SVG、AI 索引
       ↓
dist/ → Cloudflare Workers 静态资源
```

每个实体独立建档。关联用命名空间和稳定短名解决同名冲突。一次构建建立邻接表，避免每个详情页遍历全库。引用页码属于关系。版本化书目只在被公开记录引用后进入索引。独立 PDF 进入搜索和公开索引，直接指向原站，无站内详情页。一个模块只在指定已有计算器时显示参数面板。

## 浏览与数据

- /chips/ 单独加载 /chips/index.json 中的芯片搜索摘要，由全站结果筛出。详情页从板卡及方案索引汇总，板卡 PDF 不直接挂到芯片。/designs/power/ 在本页用 src/client/power.js 按原厂参数筛选，条件写入网址。/tools/ 复用资源条目和导出，默认只跳转原站。
- 首页和 /search/ 通过 src/client/search.js 共用 /knowledge/search.json 的公开摘要。首页用 suggestions.js 预览前 5 项，全站搜索用 library.js 组合筛选，每页最多 24 条。/blocks/ 显示电路图与器件，旧筛选链接保留参数转到 /search/。/designs/ 与 /resources/ 通过 Collection.astro 输出原站链接，collection.js 按查询参数在本地筛选，每页最多 20 条。
- /boards/ 使用搜索页的板卡筛选模式。chip 匹配原厂器件型号，linked 匹配文献节点，categories 匹配资料类型。仅有关联数据的板卡生成详情。/boards/短名.md 和 /boards/短名.json 来自同一份公开记录，详情的复制按钮复用 Markdown。
- /resources/ 首屏静态输出 20 份文献。/resources/documents.json 提供轻量列表，浏览器只渲染当前页。厂商和文献类型分组由 src/data/documents.js 统一定义。/resources/index.json 仍保留原厂 href，detail 指向站内详情。
- /knowledge/ 为领域入口。/knowledge/index.json 提供机器字典、节点、关系、器件和文献。/resources/index.json 保留旧字段。/agents/ 提供使用说明。
- 网址由文件短名派生。src/pages/[...artifact].js 输出静态文件。src/data/exports.js 提供格式化函数。构建不修改 public。tests/legacy/ 是旧版导出回归基准。不得把旧文件复制回 public 与新路由冲突。
- 数量级验证限内存中 1,000 个合成工程关联。生产站仍为静态构建，检索为浏览器线性筛选。大规模正文检索与分片待真实需求再选型。

## 工作目录

- src/pages/ 定义路由，src/layouts/ 维护外壳，src/components/ 放复用组件，src/styles/ 放全局及首页样式。src/data/ 是构建时的数据处理，src/client/ 是浏览器脚本。
- templates/ 放[录入模板与写作提纲](../templates/README.md)。specs/ 放规范，examples/ 放独立算例。scripts/ 放工具，tests/ 放测试和旧版导出基准。
- local/ 放本机收件、笔记与归档。node_modules/、.astro/、.wrangler/ 和 dist/ 由工具管理，不作为内容来源。

## 环境

项目 D:\Workspace\O8OS，GitHub iwb5820/O8OS，SHA-256，Node 24，Astro。npm ci 安装，npm run dev 开发，npm test 与 npm run check:site 验证，npm run preview 预览。使用 PowerShell 7 运行 ./scripts/check-planning.ps1 检查文档与独立算例。

GitHub main 自动触发 Cloudflare Workers，构建 npm run build，部署 npx wrangler deploy --assets=./dist。wrangler.jsonc 保留 o8os、2026-12-10 和 ./dist。腾讯云注册域名，Cloudflare 接入。仅发布 dist。不要把原件或未获许可的文件放在 public、content 或 Git。开发文件访问和监听排除 local/。

参阅 [录入规范](TAXONOMY.md)、[管理选型](CMS.md)、[批量收件](LIBRARY.md)。
