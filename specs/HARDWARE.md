# O8OS HARDWARE.md · 内部草案 0.1.0

为简单电路块提供一份人和 AI 都能阅读的说明，配套 metadata.json 描述可复算参数。首版只接收未实测的草稿，避免尚未设计好证据结构就导出「已验证」。此规范尚未接入生产网站。

网站 V0.5 的 /blocks/短名/HARDWARE.md 是站点 Markdown 导出；站点 JSON 保留历史字段。本文的实验性 metadata.json 示例独立保留，不宣称两种格式一致。

## 文件契约

| 字段 | 约定 |
| --- | --- |
| schemaVersion / version | 数据格式版本与电路资料版本各自递增 |
| id / slug / title | 稳定编号、路径短名、展示名称 |
| status / license / evidence | 首版限定 draft、明确授权状态、空证据数组。pending 表示许可待确定 |
| connections | 文字节点连接，按名称与图纸对应 |
| assumptions / limitations | 模型假设、适用边界、未核对项 |
| parameters | key 唯一，unit 给出计算单位，meaning 说明含义 |
| formula | 展示用公式。禁止将外来公式作为代码执行 |
| cases | 独立算例。inputs 和 output.key 必须引用参数表。容差 tolerance 表示与输出同单位的绝对数值误差 |
| sources | 资料链接或同目录可定位的推导章节 |

[JSON Schema](hardware.schema.json) 检查通用文件结构。物理语义另外检查。分压实例中仅 RL 允许 null 表示空载，R1、R2 和有限负载必须大于零。JSON 用 Ω，显示可换为 kΩ。算例容差与元件制造公差无关。

从 [模板](../templates/block/HARDWARE.md) 开始，对照 [说明](../examples/divider/HARDWARE.md) 与 [数据](../examples/divider/metadata.json)。生产化时从同一来源生成 Markdown 和页面，新规范不得覆盖旧数据。禁止为解决缺字段而编造数值。

## 首批复用测试

把说明与 JSON 交给独立读者，要求解释两个输出差异、列出仍缺少的接收端条件、指出证据状态与版本。若只回答 3.33 V 或把未测写成实测，判定复用失败。
