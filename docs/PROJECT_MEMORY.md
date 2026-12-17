# 项目记忆 · O8OS

更新于 2026-12-17。进入新会话先对照 Git 与工作区。此处保存跨任务要用的事实和决策，不能当作实时部署监控。

## 已确认

- 用户指定 D:\Workspace\O8OS 为本地操作目录，仓库 iwb5820/O8OS。优先使用中文沟通，围绕 AI、硬件、嵌入式和电路设计积累资料。
- 网站 [o8os.com](https://o8os.com/) 和 www 已在此前会话验证。GitHub main 自动触发 Cloudflare Workers 静态部署。已知基线 55f88b4。Node 24，Astro，详情见 [架构](ARCHITECTURE.md)。
- 远端使用 SHA-256，本地已迁移成功。此前直连不稳定，项目在本机使用代理。遇到网络问题先区分连通性、读取和推送，避免记录个人网络配置。
- 线上 v0.1 为三个草稿算例，已有 /llms.txt 和模块的 Markdown、JSON、SVG。没有实测、电路工程下载、MCP 或正式 API。首页及资源由 generate.mjs 生成。

## 2026-12-17 规划轮

用户要求先创建目录、依次形成规划和记忆。新增 docs、specs、templates、examples、scripts 和根目录协作文件，纠正了 README 中的托管方式。初始资料只用于本地开发，未发布。后续从 [路线图](ROADMAP.md) 继续。

建议先做可复算的模块库，用分压作为端到端样例。品牌提案为 Open Hardware Intelligence，建议 B 工业仪器视觉配文档排版。HARDWARE.md 是内部草案，首个 Schema 只支持未实测资料。以上为工作提案。

## 待定和下一步

1. 在浏览器打开 [本地比较页](design/compare.html)。同一内容比较 A/B/C，收集用户选择后修订 DESIGN.md。品牌英文名、字标、颜色、开放许可、双语节奏尚未定稿。
2. 做分压详情与旧格式兼容测试。示例不直接替换生产 JSON，分压加载与单位换算见 [算例](../examples/divider/HARDWARE.md)。
3. 发布前复核历史 npm 提示和默认 workers.dev 地址的隐私设置。未经核实不声称已处理。
4. 下一次重要工作结束后记录决定、原因、测试和遗留事项。保留最近状态，将长篇历史交给 Git。

## 本轮检查记录

- PowerShell 7 运行 scripts/check-planning.ps1 通过，检查 20 份 Markdown 的本地文件链接、样例 Schema、空载 3.333333 V 和接入 20 kΩ 后的 2.500000 V。
- 离线比较页经 Chrome 的 360、768、1440 px 宽度测试，三个主题切换无页面横向溢出；读数切换、RC 筛选、空结果和清除筛选均通过。尚待人眼评审和无障碍复核。
- 本次只新增本地规划、示例和检查工具并更新 README。未更改生产代码、依赖、DNS 或自动部署配置，未推送。
