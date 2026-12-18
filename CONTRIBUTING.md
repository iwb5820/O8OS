# 贡献流程

收录资料或链接优先使用 [录入指南](docs/LIBRARY.md)。按 [模板说明](templates/README.md) 选择要复制的文件。普通录入无需修改导出程序或新建计算器。

1. 查阅 [项目记忆](docs/PROJECT_MEMORY.md) 与 [路线图](docs/ROADMAP.md)，用 git status -sb 检查现有修改。确定单次交付范围。
2. 选择 [电路](templates/block/index.md)、[器件](templates/component/record.json)、[资源](templates/resource/entry.md) 或 [书目](templates/resource/source.json) 模板。补充来源、单位、证据、版本和许可。固件参阅 [固件约定](specs/FIRMWARE.md)。
3. 按 [分类规范](docs/TAXONOMY.md) 编辑 content/ 中的条目。规划样例在 examples/，禁止直接覆盖 public。新增资料先检查第三方授权。
4. 运行 PowerShell 7 的 ./scripts/check-planning.ps1。它检查本地 Markdown 文件路径、样例结构和两个算例，不检查外部链接、锚点、网页渲染或物理性能。
5. 运行 npm test 和 npm run check:site，检查数据、构建和站内链接。如有页面改动，另检查移动端、键盘、错误输入和下载。提交说明列明影响范围、验证方法、未验证项及回退办法。
6. 审查 git diff --cached，排除凭据、个人信息和无关文件。重要决策记入项目记忆。合并或推送 main 前确认发布意图。
