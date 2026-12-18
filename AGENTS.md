# O8OS 协作入口

在这个仓库开始任务时，先读 [项目记忆](docs/PROJECT_MEMORY.md) 与 [路线图](docs/ROADMAP.md)，再运行 `git status -sb`。以实际文件和用户最新决定为准。与用户用中文沟通，给出可复核的结果。仓库内的文件承载长期记忆。

## 按任务查阅

- 资料批次、工具整合与公开边界 → [录入指南](docs/LIBRARY.md)。用户指定来源后再评估复用，暂停扩充内容和自研仿真、计算引擎。原件与清单只留在 local/，不直接发布。
- 产品与栏目 → [定位](docs/VISION.md)。
- 页面和交互 → [视觉规范](DESIGN.md) 和 [首页方向比较](docs/design/README.md)。用户已选定 A 极简文档。首页优先说明用途并引导访问，避免首屏放具体小电路或计算器。动效应保留暂停与减少动态效果支持。
- 技术资料 → [内容标准](docs/CONTENT_STANDARD.md)、[验证规则](docs/VERIFICATION.md)、[术语](docs/TERMINOLOGY.md)。
- 结构化数据 → [硬件规范](specs/HARDWARE.md)、[Schema](specs/hardware.schema.json)、[分压样例](examples/divider/HARDWARE.md)。
- 构建、路径与发布 → [架构](docs/ARCHITECTURE.md)、[贡献流程](CONTRIBUTING.md)。

## 工作边界

1. 先读 [分类与录入规范](docs/TAXONOMY.md)。内容维护在 content/，唯一字典是 content/taxonomy.json。页面在 src/pages，静态导出函数在 src/data/exports.js。构建不再重写 public。不要覆盖用户改动。
2. 严格区分计划、已实现、已部署和已实测。缺少实物、数据或出处时明确未知项。演示数字不能作为器件规格、测试结果或生产承诺。
3. 本地 Git 已与远端匹配。不要重建仓库、改写历史或切换对象格式。推送 main 会触发生产部署，按用户要求安排发布。不要把账号凭据、代理设置、个人邮箱、手机或令牌写进文档。
4. 结束重要任务时更新项目记忆。记录日期、已确认的决定及原因、变更文件、验证结果、待办和下一项可执行工作。新决定替代旧决定时记录变化。不要复制聊天记录。
