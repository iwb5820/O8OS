# O8OS · 开放电路参考库

[线上网站](https://o8os.com/) · [项目记忆](docs/PROJECT_MEMORY.md) · [路线图](docs/ROADMAP.md) · [协作入口](AGENTS.md)

当前站点收录电阻分压、RC 低通与 LED 限流三个未实测的示例，提供计算、图纸和 Markdown / JSON 下载。当前页面采用 A 极简文档风格，提供 /blocks/divider/、/blocks/lowpass/、/blocks/led/ 三个详情页。

## V0.5 知识库

[电子工程领域与标签规范](docs/TAXONOMY.md) · [架构](docs/ARCHITECTURE.md) · [开源 CMS 选型](docs/CMS.md)

从 /knowledge/ 浏览 19 个领域和关联。新增模块参照 templates/block/index.md。每次发布前运行 npm test 与 npm run check:site。

## 页面入口

首页 / 用分层芯片插画、使用步骤与问题引导访问。电路与资料搜索在 /blocks/，快捷键为 /。/agents/ 提供参数复制说明、复核问题与旧索引。/resources/ 是资源目录。

## 批量资料与外部工具

[录入指南](docs/LIBRARY.md) · [资源模板](content/resources/template.md) · [来源模板](templates/resource/source.json)

原件放在本机 local/inbox/，执行 `npm run library:scan` 可生成本机去重清单。资料不会因此发布。网站从 content/resources/ 读取明确公开的条目，/resources/ 展示目录，/resources/index.json 提供结构化索引。运行 `npm test` 检查清单和目录规则。

## 从这里开始

| 要做什么 | 入口 |
| --- | --- |
| 研究产品与内容 | [定位](docs/VISION.md) · [标准](docs/CONTENT_STANDARD.md) · [证据](docs/VERIFICATION.md) |
| 决定视觉方向 | [视觉规范](DESIGN.md) · [离线比较说明](docs/design/README.md) |
| 编写第一份模块 | [硬件规范](specs/HARDWARE.md) · [样例](examples/divider/HARDWARE.md) · [模板](templates/block/HARDWARE.md) |
| 本地开发或发布 | [架构](docs/ARCHITECTURE.md) · [贡献流程](CONTRIBUTING.md) |

Node 24 环境首次安装运行 `npm ci`。开发使用 `npm run dev`。构建使用 `npm run build`，再执行 `npm run preview`。模块通过静态路由导出，首页与详情页在 src/pages 维护，请先核对 Git 状态。

Cloudflare Workers 从 GitHub main 自动部署 dist。离线规划与样例不进入 dist。PowerShell 7 中使用 `./scripts/check-planning.ps1` 检查规划资料和分压算例。

仓库许可待定。使用或再分发前请核对具体文件的授权范围。
