# O8OS · 电子工程参考库

[网站](https://o8os.com/) · [录入指南](docs/LIBRARY.md) · [分类与标签](docs/TAXONOMY.md) · [项目进度](docs/ROADMAP.md) · [协作入口](AGENTS.md)

O8OS 为工程师和 AI 整理电路、器件、参考工程和文献。首页提供全站搜索，参考设计可按应用或芯片平台筛选，评估板可按芯片找原厂文件，电路库按图浏览，文献库可按板卡型号、编号和标题找 PDF。现有分压、RC 低通、LED 限流三个算例均未实测。

## 资料放在哪里

| 手里的资料 | 存放位置 | 起点 |
| --- | --- | --- |
| 原始 PDF、压缩包、工程文件 | `local/inbox/批次/` | 保留文件名和原目录，暂存即可 |
| 私人笔记、待确认的链接 | `local/notes/` | 留在本机 |
| 原厂参考设计 | `content/designs/厂商.json` | [录入规则](docs/LIBRARY.md)，原厂方案链接和分类 |
| 英飞凌评估板 | `content/boards/` | 型号、原厂器件、资料关联和公开 PDF。详见[录入指南](docs/LIBRARY.md) |
| 原厂 PDF 直链 | `content/pdfs/短名.json` | [两字段模板](templates/resource/pdf.json)，只填标题和链接 |
| 手册或数据表的公开书目 | `content/sources/短名.json` | [来源模板](templates/resource/source.json)，每个版本一份 |
| 参考工程、指南、仿真和计算工具入口 | `content/resources/主题/短名.md` | [资源模板](templates/resource/entry.md) |
| 电路模块 | `content/blocks/短名/index.md` | [电路模板](templates/block/index.md)，可附同目录 `schematic.svg` |
| 器件类别或具体型号 | `content/components/短名.json` | [器件模板](templates/component/record.json) |

**原件留在 `local/`。** 该目录不进 Git 和网站。进入 `content/` 的草稿也可能被提交。只有可公开的信息才放在这里。参考设计、板卡与 PDF 直链目录全部公开。其他条目从标记为 `draft: false` 的条目及其引用的书目生成页面。放在 `public/` 的文件会原样发布。

## 本地运行

在仓库根目录使用 Node 24。首次安装依赖运行 `npm ci`。

| 操作 | 命令 |
| --- | --- |
| 启动开发网站 | `npm run dev`，打开终端显示的地址 |
| 清点原件，可选 | `npm run library:scan`，清单写到 `local/inventory.json` |
| 检查数据和关联 | `npm test` |
| 构建并检查页面、下载和内链 | `npm run check:site` |
| 预览上次构建 | `npm run preview` |
| 检查文档链接、硬件规范和算例 | PowerShell 7 中运行 `./scripts/check-planning.ps1` |

单独构建用 `npm run build`。推送 GitHub `main` 会触发 Cloudflare Workers 部署 `dist/`。发布流程见 [贡献说明](CONTRIBUTING.md)。

## 修改项目

| 目标 | 入口 |
| --- | --- |
| 首页、导航与详情 | [页面](src/pages/) · [布局](src/layouts/) · [组件](src/components/) · [样式](src/styles/) · [视觉规范](DESIGN.md) |
| 搜索、分类、引用和导出 | [浏览器交互](src/client/) · [数据处理](src/data/) · [分类字典](content/taxonomy.json) · [架构](docs/ARCHITECTURE.md) |
| 脚本与回归检查 | [工具脚本](scripts/) · [测试与旧版基准](tests/) |
| 产品和内容标准 | [定位](docs/VISION.md) · [内容标准](docs/CONTENT_STANDARD.md) · [验证规则](docs/VERIFICATION.md) · [术语](docs/TERMINOLOGY.md) |
| 编写工程文档 | [模板说明](templates/README.md) · [硬件规范](specs/HARDWARE.md) · [固件约定](specs/FIRMWARE.md) · [分压样例](examples/divider/HARDWARE.md) |
| 查看项目决定 | [当前记录](docs/PROJECT_MEMORY.md) · [设计比较](docs/design/README.md) · [CMS 选型](docs/CMS.md) |

仓库许可待定。使用或再分发前请核对具体文件的授权范围。
