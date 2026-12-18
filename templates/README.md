# O8OS 模板选择

## 录入网站

复制模板到目标目录后再编辑。支持草稿的条目先保留草稿。PDF 直链放入目录后会随下次部署公开。填写要求见 [分类规范](../docs/TAXONOMY.md) 和 [资料录入指南](../docs/LIBRARY.md)。

| 复制哪份 | 放到哪里 | 关联方式 |
| --- | --- | --- |
| [电路](block/index.md) | `content/blocks/短名/index.md` | 用 `components` 引用器件，可选配图 |
| [器件](component/record.json) | `content/components/短名.json` | `family` 表示类别，`part` 表示实际型号 |
| [资源](resource/entry.md) | `content/resources/主题/短名.md` | `section` 选择栏目，`blocks` 关联电路，`related` 关联其他资源 |
| [PDF 直链](resource/pdf.json) | `content/pdfs/短名.json` | 标题加原厂链接，直接公开，条目用 pdfs 关联 |
| [书目](resource/source.json) | `content/sources/短名.json` | 在引用方的 `citations` 里填写短名和位置 |

资源文件名在所有子目录中保持唯一，避免使用保留名 `index.md` 和 `template.md`。同一手册有多个引用位置时，共用一份书目。修订版另建文件。

## 撰写配套文档

下列提纲用于组织正文或工程交付文件。网站的字段格式以上表为准。

- [电路说明](block/HARDWARE.md) 和 [分压样例](../examples/divider/HARDWARE.md)
- [器件说明](component/README.md)
- [整板说明](design/README.md) 和 [测试记录](design/TEST.md)
- [技术指南](guide/README.md)
