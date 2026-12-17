# O8OS 资料录入指南

**先放原件，选定来源后再整理。** 本机工作目录为 D:\Workspace\O8OS。现阶段无需选 PDF 解析器、仿真引擎、数据库或第三方 API。

| 你手上有什么 | 现在放哪里 | 公开范围 |
| --- | --- | --- |
| 整批 PDF、扫描件、表格、压缩包、工程目录 | local/inbox/，保留现有目录层级即可 | 本机，不进 Git 或网站 |
| 工作笔记、待核对的摘录 | local/notes/，需要时自建 | 本机 |
| 可公开的文献、器件手册或项目出处 | content/sources/ 下的 JSON | 文件可进 Git，引用到的字段会随条目公开 |
| 已整理的说明、工具入口、项目介绍 | content/resources/ 下的 Markdown | 文件可进 Git，仅 draft 为布尔值 false 的条目进入网站 |

模块、器件、领域、标签和引用参见 [分类与录入规范](TAXONOMY.md)。

## 1　先收件

可按批次建子目录。例如将多种文件直接放进 D:\Workspace\O8OS\local\inbox\第一批。保持原件和文件名不动。这里不会自动上传或发布。新环境首次运行下列命令也会自动建收件箱。

```cmd
cd /d D:\Workspace\O8OS
npm run library:scan
```

可随时跳过清点，等需要时再运行。它按文件内容计算 SHA-256，在 local/inventory.json 保存相对路径、扩展名、字节数及相同副本。多个副本保留所有路径。同名不同内容分别登记。只读取、跳过子目录中的符号链接，不自动解压、执行、OCR、提取正文、移动或删除文件。每次重新扫描会重写清单，工作笔记另存。清单不代替原始文件备份，也不能识别内容相近但排版不同的 PDF。

注意不要将原件放进 public/，该目录会直接复制到网站。local/ 已排除 Git、Astro 的开发文件监听与常规文件访问。不要强制添加到 Git，也不要在网页源码中引用 local/。本地原件请自行保留备份。

## 2　收录一个已选定的资源

在 content/resources/ 复制 template.md，用英文小写、数字和单个短横线命名。允许按主题建子目录，全站文件短名必须唯一。文件名决定 /resources/短名/ 地址，已发布后不要随意重命名。示例仅说明格式，保留 draft 为 true。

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
- 电路库 /blocks/ 按标题、摘要、分类、标签、短名、电路与出处查找，多关键词用空格分隔。筛选后可复制浏览器地址分享搜索条件。搜索词会进入网址，请不要输入私密信息。回车聚焦首个匹配项，Esc 清空。搜索范围限公开字段，不检索原始 PDF 正文。

## 3　同一份手册，多处引用

有需要时从 templates/resource/source.json 复制至 content/sources/，按版本使用独立的文件名，例如 manual-revb.json。仅填可以公开的书目信息。下例展示全部字段，其中 title 和 format 必填。

```json
{
  "title": "文档正式标题",
  "format": "PDF",
  "publisher": "发布机构",
  "edition": "Rev. B",
  "url": "https://example.org/"
}
```

没有公开原站可省略 url。来源记录不要写入本机路径、清单、签名链接或未经允许的摘录。需要从本机原件追溯时，在 local/notes/ 自行记下来源短名与原件 SHA-256 的对应关系。

在资源的 Markdown 文件中，用以下片段替换 citations 空数组。

```yaml
citations:
  - id: manual-revb
    locator: "PDF 第 17 页 · 表 3"
```

同一份手册可供多条资料引用。每条写自己的页码、章节、表号或文件内位置。一个条目也可列多个出处。修订版另建短名，保留旧引用。资料目录只显示已发布条目，未关联书目不会单独生成网页。

## 4　审核与发布

1. 核对来源、版本、授权和公开边界。可访问的网页与可再分发的原件是两项独立判断。
2. 仅把准备公开的条目改为 draft: false。本机执行 npm run build 与 npm run preview。检查控制台打印的预览地址及 /resources/、/resources/index.json、详情页、电路库搜索、电路回链。保留草稿时改回 true，再构建。
3. 执行 npm test 并检查 git status -sb。GitHub main 的推送会触发生产部署。私有资料始终保留在 local/。draft 只控制网页生成，不能保护 Git 中的文件。
4. 所有条目都可从站内入口撤回。先删除其他已公开条目对它的 related 引用，再改回草稿、重新构建并按计划发布。已进入 Git 的文件仍可能存在历史中。

## 工具接入顺序

等你提供目标项目或参考资料。先确认用途与缺口，再评估维护状态、许可、参数单位、输入数据去向和可复现算例。优先使用原站链接或项目已有的接口。只有确有集成需求时才评估嵌入、适配、版本固定和异常回退。目前只提供外链和出处，不加载第三方运行时代码。

既有三个基础电路保留原计算示例。电路详情的相关资源入口与资源详情的相关电路入口由 blocks 生成。新资源索引使用 /resources/index.json，原 /llms.txt 和旧版电路数据保持兼容。
