# O8OS 资料录入指南

**先放原件，选定来源后再整理。** 本机工作目录为 D:\Workspace\O8OS。现阶段无需选 PDF 解析器、仿真引擎、数据库或第三方 API。

| 你手上有什么 | 现在放哪里 | 公开范围 |
| --- | --- | --- |
| 整批 PDF、扫描件、表格、压缩包、工程目录 | local/inbox/，保留现有目录层级即可 | 本机，不进 Git 或网站 |
| 工作笔记、待核对的摘录 | local/notes/ | 本机 |
| 可公开的文献、器件手册或项目出处 | content/sources/ 下的 JSON | 文件可进 Git，引用到的字段会随条目公开 |
| 已整理的说明、工具入口、项目介绍 | content/resources/ 下的 Markdown | 文件可进 Git，仅 draft 为布尔值 false 的条目进入网站 |

模块、器件、领域、标签和引用参见 [分类与录入规范](TAXONOMY.md)。

## 快速收录 PDF 链接

平时只需提供链接。核对文献标题和可直接访问的厂商地址后，将 [两字段模板](../templates/resource/pdf.json) 复制为 `content/pdfs/英文短名.json`。每份一条，文件名用小写英文、数字和短横线。示例见 [AN216](../content/pdfs/mps-an216.json)。

- `title` 填原文标题，保留文档编号。通过 `url` 指向公开 HTTPS 原文，先移除统计参数，再打开链接确认仍可访问。需要身份认证的地址、临时签名和私人分享链接不要收录。
- 这个目录里的记录会全部公开。没有草稿标记，也不需要摘要、页码或引用说明。网站只展示标题与 PDF 标记，点击在新标签页打开原文。原件不进仓库。
- 单独收录后可从首页、文献库、知识分类和搜索进入。要显示在已有条目下，可在该条目中写 `pdfs: [mps-an216]`。只关联确实适用的条目。需要按修订版记录引用位置时再使用第 3 节的书目方式。

## 1　先收件

可按批次建子目录。例如将多种文件直接放进 D:\Workspace\O8OS\local\inbox\第一批。保持原件和文件名不动。这里不会自动上传或发布。新环境首次运行下列命令也会自动建收件箱。

```cmd
cd /d D:\Workspace\O8OS
npm run library:scan
```

可随时跳过清点，等需要时再运行。它按文件内容计算 SHA-256，在 local/inventory.json 保存相对路径、扩展名、字节数及相同副本。多个副本保留所有路径。同名不同内容分别登记。只读取、跳过子目录中的符号链接，不自动解压、执行、OCR、提取正文、移动或删除文件。每次重新扫描会重写清单，工作笔记另存。清单不代替原始文件备份，也不能识别内容相近但排版不同的 PDF。

注意不要将原件放进 public/，该目录会直接复制到网站。local/ 已排除 Git、Astro 的开发文件监听与常规文件访问。不要强制添加到 Git，也不要在网页源码中引用 local/。本地原件请自行保留备份。

## 2　收录一个已选定的资源

将 [资源模板](../templates/resource/entry.md) 复制到 content/resources/，用英文小写、数字和单个短横线命名。允许按主题建子目录，全站文件短名必须唯一。文件名决定 /resources/短名/ 地址，已发布后不要随意重命名。示例仅说明格式，保留 draft 为 true。

```yaml
---
draft: true
section: calculators
title: "工具原名"
summary: "用一句话写清适用场景和输入输出"
source: "https://example.org/"
tags: []
blocks: []
related: []
citations: []
---
```

- section 有四种选择。guides 参考资料，projects 工程资源，simulation 电路仿真，calculators 计算工具。
- tags 是主题词或型号。blocks 关联电路短名，使用已收录的短名，如 divider、lowpass、led。related 写其他已公开资源短名，填写一方即可双向显示。没有关联留空数组。
- 仿真与计算工具的 source 必须是用户指定的原站 HTTPS 地址。其他条目也可使用该字段。不要放带登录信息、临时签名或个人信息的链接。
- 第二条分隔线后可写自己的 Markdown 说明。只录入适用条件和可公开资料，不把外部 HTML、脚本、宏或未知文档内容直接作为站点代码。
- 全站搜索 /search/ 按标题、摘要、分类、标签、短名、电路与出处查找，多关键词用空格分隔。筛选后可复制浏览器地址分享搜索条件。搜索词会进入网址，请不要输入私密信息。回车聚焦首个匹配项，Esc 清空。搜索范围限公开字段，不检索原始 PDF 正文。

首页导航下方的搜索框可按 / 聚焦，输入关键词后预览最多五项。上下键可移动焦点，Esc 收起，回车打开选中条目或带搜索词进入全站搜索。首页与全站搜索使用同一份公开索引，依次优先展示同名条目、标题匹配和其他字段匹配。可搜文献名称、机构、版次、位置和引用用途，不能搜索外部 PDF 正文。

### 工程附件

按需在资源的头部填写 `files` 列表。用 `kind` 选择 schematic（原理图）、pcb（布局）、bom（物料表）、firmware（固件）、project（工程包）或 report（测试记录）。`title` 标明文件名、板次或工具版本，`url` 使用公开 HTTPS 地址。附件为空时自动隐藏文件区。已有仿真和计算入口用 `related` 关联。

```yaml
files:
  - kind: pcb
    title: "控制板布线 · Rev B"
    url: "https://example.org/board-revb"
```

## 3　同一份手册，多处引用

有需要时将 [来源模板](../templates/resource/source.json) 复制至 content/sources/，按版本使用独立的文件名，例如 manual-revb.json。仅填可以公开的书目信息。下例展示全部字段，其中 title 和 format 必填。

```json
{
  "title": "文档正式标题",
  "format": "PDF",
  "publisher": "发布机构",
  "edition": "Rev. B",
  "url": "https://example.org/manual-revb.pdf"
}
```

没有公开原站可省略 url。来源记录不要写入本机路径、清单、签名链接或未经允许的摘录。需要从本机原件追溯时，在 local/notes/ 自行记下来源短名与原件 SHA-256 的对应关系。

在资源的 Markdown 文件中，用以下片段替换 citations 空数组。

```yaml
citations:
  - id: manual-revb
    locator: "第 17 页 · 表 3"
    page: 19
    purpose: "核对模拟输入范围和测试条件"
```

locator 是给读者看的定位文字，可写章节、印刷页码、图号或表号。purpose 可选，简要说明要从原文核对什么。page 可选，仅在 url 直达 PDF 且已确认文件页序时填写正整数。文件第一页记作 1，封面、目录也计入。示例中印刷第 17 页对应文件第 19 页。只有厂商介绍页时，保留原网址，省略 page，不推算偏移量。

同一条目多次引用同一版本时，重复使用相同 id，每处各写一组位置。页面合并书目，文献页反向列出使用它的条目和位置。网页保留原文入口，并为已知文件页序生成带 #page= 的链接。阅读器忽略页码时可按文字定位。未提供公开网址时只显示书目和位置。网站不自动下载、嵌入或转载原文。

同一份手册可供多条资料引用。每条写自己的页码、章节、表号或文件内位置。一个条目也可列多个出处。修订版另建短名，保留旧引用。资料目录只显示已发布条目，未关联书目不会单独生成网页。

## 4　审核与发布

1. 核对来源、版本、授权和公开边界。可访问的网页与可再分发的原件是两项独立判断。
2. 仅把准备公开的条目改为 draft: false。本机执行 npm run build 与 npm run preview。检查控制台打印的预览地址及 /resources/、/resources/index.json、详情页、设计分类、全站搜索、电路回链。保留草稿时改回 true，再构建。
3. 执行 npm test 并检查 git status -sb。GitHub main 的推送会触发生产部署。私有资料始终保留在 local/。draft 只控制网页生成，不能保护 Git 中的文件。
4. 所有条目都可从站内入口撤回。先删除其他已公开条目对它的 related 引用，再改回草稿、重新构建并按计划发布。已进入 Git 的文件仍可能存在历史中。

## 工具接入顺序

目前只收录 [MPS 设计工具](https://www.monolithicpower.cn/cn/design-tools/design-tools.html)和[英飞凌 IPOSIM](https://www.infineon.cn/design-resources/simulation-modeling/iposim-infineon-power-simulation-tool-plecs)，在 content/resources/tools/ 维护。新来源由用户指定。工具箱与全站搜索共用条目，原站在新标签页打开。确认供应商允许嵌入并复核其专用地址后，才在 src/data/tools.js 的 approvedFrames 按条目短名登记同源 HTTPS 地址。条目页需点击才加载沙箱框架，关闭即卸载，原站链接始终可用。当前登记表为空。

先确认用途与缺口，再评估维护状态、许可、参数单位、输入数据去向和可复现算例。优先使用原站链接或项目已有的接口。只有确有集成需求时才评估嵌入、适配、版本固定和异常回退。目前只提供外链和出处，不加载第三方运行时代码。

既有三个基础电路保留原计算示例。电路详情的相关资源入口与资源详情的相关电路入口由 blocks 生成。新资源索引使用 /resources/index.json，原 /llms.txt 和旧版电路数据保持兼容。

## 原厂参考设计

公开索引按厂商保存在 `content/designs/`。以 [MPS 示例](../content/designs/mps.json) 为准。文件中的条目会直接公开，采集原件和工作清单留在本机。

1. 从厂商公开目录定位具体方案页。MPS 的入口为[应用参考设计](https://www.monolithicpower.cn/cn/design-tools/application-reference-designs.html)和[合作伙伴参考设计](https://www.monolithicpower.cn/cn/design-tools/reference-design-partners.html)。有二级目录时优先取具体方案。器件购买页、登录表单、下载包和报告不单独计作设计。
2. 用分类字典中的厂商短名填 `vendor`。在 `groups` 记录分组名称、应用或平台类型、官方目录地址和涉及的技术领域。条目使用稳定的 `id`、标题、原厂 HTTPS 地址和一个或多个分组。可选 `parts` 收录目录明确列出的相关型号或参考编号。
3. 按原厂规范网址合并跨组记录，去掉跟踪参数。标题相同时补上目录中的平台或供电分组。核对官方站点地图、抽查落地页，检查 `/designs/`、全站搜索和 `/resources/index.json`。收录链接不代表 O8OS 已验证电路或获得转载工程文件的权利。

## 芯片与电源筛选

- 方案的 parts 可含参考编号。另在 devices 逐项填写经原厂确认的芯片型号，须为 parts 的子集。板卡用料沿用原厂型号与器件链接。src/data/chips.js 以厂商与完整型号识别，不合并封装后缀，路径冲突会中止构建。板卡配套 PDF 仅说明关联关系。
- power 为可选字段。group 对应本方案的原厂分组，使用该组 source 作为参数出处。kind 填 AC 或 DC，topology 记录拓扑。input 以 V 记录闭区间。原厂只写全电压范围时填 universal 为 true，不推断上下限。
- outputs 为明确输出电压列表，range 为连续区间，multi 表示未逐路列出，三者择一。amps 和 watts 分别以 A 和 W 记输出电流上限及功率，isolation 仅在明确时填 yes 或 no。多路或多档电流无法配对时省略 amps。电压、电流和功率是方案级初筛依据，不能代替对同一工况的核查。
- 缺失字段不匹配对应条件。实例如 [MPS 汽车参考设计表](https://www.monolithicpower.cn/cn/design-tools/application-reference-designs/automotive.html) 和 [AC/DC 参考设计表](https://www.monolithicpower.cn/cn/design-tools/application-reference-designs/ac-dc-reference-designs.html)。新增批次后运行 npm test 与 npm run check:site，复核来源、档位、边界与空结果。

## 评估板与配套资料

以[英飞凌样例](https://www.infineon.cn/evaluation-board/EVAL-ISO1H811G)为例，保留官方页面中的板卡型号。型号相似不能作为器件兼容或文献适用的证据。

- `content/boards/infineon.json` 是可用型号列表。按厂商目录核实落地页，返回分类页或 404 的条目先在本地留档。仅有型号时仍可通过搜索直达原厂。
- `ifx-boards.json` 用型号作键。parts 只列原厂物料栏目明确关联的型号与产品页，不表示完整 BOM。pdfs 使用文献编号。assets 只记录标题、类别、原厂栏目与访问限制，不能把栏目链接当成工程包下载。
- `ifx-documents.json` 仅保存核验过的公开 PDF 标题、类型和直链。相同地址共用一条文献，不能仅凭标题去重。沿用已存在的样例编号。后续更新前对比新增、缺失与变更，避免覆盖人工校正。
- 抓取副本、检查日志和工作清单保留在本机 local/。线上不保存原厂压缩包、PDF 文件和受限链接。文献标题可用于定位资料，不能当成参数或实测证据。
- 发布前运行 npm test 与 npm run check:site。用 EVAL-ISO1H811G 核对四份资料，用 CY4531 核对器件反查及工程访问提示。复核受限资源只指向原厂栏目，导出的 Markdown 与 JSON 应共用同一来源。
