# 架构与发布

## v0.4 资源框架 · Git 基线 b88039c

```text
generate.mjs
  ├─ 生成下载资料，供 src/modules.js 读取
  └─ public/{divider,lowpass,led}.{json,md,svg} + llms.txt
         ↓ src/pages + src/components + src/site.css → astro build
       dist/ → Cloudflare Workers 静态资源 → https://o8os.com/
```

本机项目位于 D:\Workspace\O8OS。仓库 [iwb5820/O8OS](https://github.com/iwb5820/O8OS) 使用 SHA-256，生产分支 main。Node 24、npm 锁文件、Astro 静态构建。域名在腾讯云注册，Cloudflare 管理站点接入。生产变更前重新确认控制台设置。

| 项目 | 当前记录 |
| --- | --- |
| 安装 | npm ci |
| 本地开发 | npm run dev，修改生成器后重启 |
| 构建 / 预览 | npm run build / npm run preview |
| Workers 构建 | npm run build |
| Workers 部署 | npx wrangler deploy --assets=./dist |
| Wrangler | wrangler.jsonc 中的 o8os、2026-12-10、./dist |
| 已知可用的模拟部署 | npx wrangler@4.175.0 deploy --assets=./dist --dry-run |

首页 src/pages/index.astro 和详情页 src/pages/blocks/[id].astro 由 Astro 渲染。开发和构建仅重写 public 下的生成物。不要将仓库根目录作为静态资源目录。docs、examples、templates、specs、scripts 供协作和验证使用，当前构建不发布这些目录。

## 资源站点的构建边界

- 本地资料流独立运行。local/inbox/ → npm run library:scan → local/inventory.json。生产构建不读取清单、原件或笔记，开发服务排除 local/。升级 Vite 时核对 astro.config.mjs 的默认排除项。
- 公开路径由 content/resources/**/*.md 的短名决定。src/resources.js 在构建时收集条目与书目。src/catalog.js 使用 Astro 自带的 Zod 校验显式公开的条目，解析引用并生成反向关联。仅被公开条目引用的 content/sources/*.json 字段进入公开索引。
- 首页说明工作流。电路库 /blocks/ 提供原首页的搜索和已收录组，首页旧锚点按原 ID 跳转。/agents/ 说明复制工况和读取索引的方法。/resources/ 汇总电路及四类资源，预留位置只显示用途和状态。/resources/index.json 中 blocks 为原电路摘要，items 为新增资源，sections 为栏目表。/resources/短名/ 是公开详情。原三个算例和 /llms.txt 保持兼容。
- 目前只显示站外链接。第三方嵌入、模型上传、在线调用与下载再托管均未启用。详细流程见 [录入指南](LIBRARY.md)。

## 下一次数据迁移顺序（详情路由已经就绪）

1. 先记录现有 11 个公开文件和字段。保留 /、/llms.txt、/divider.*、/lowpass.*、/led.* 的旧链接及 JSON 语义。
2. 先迁移 divider。计划以 content/blocks/divider/metadata.json 保存结构化事实，以正文和原理图源文件补充说明。构建生成页面、HARDWARE.md 和 JSON，计算器与导出共用同一组参数。示例目录不能直接当作正式库。
3. 新页面使用 /blocks/divider/，带版本的数据放在独立路径。旧 /divider.json 由适配器输出，不能直接替换为新 Schema。字段冲突时构建失败。
4. 为旧 URL、默认计算、异常输入、下载、键盘导航与移动布局补测试后再迁移其他模块。保留稳定的 Git 版本作为回退点。生产回退使用经确认的已知良好部署或新建回退提交。

## 排查顺序

克隆失败先检查 Git 连接与对象格式。构建失败查看首条 npm 或 Astro 错误。部署失败检查实际 dist 产物、Worker 名称、兼容日期、资源目录。上线后核实页面内容、JSON 字段和 Markdown 链接，不能只看 HTTP 状态码。
