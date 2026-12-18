# O8OS 电子工程分类与录入规范

**V0.5　·　内部工作规范**　机器字典在 `content/taxonomy.json`。此文是首版快照，变更以字典为准。

## 先确定记录代表什么

| 对象 | 建档位置 | 如何引用 |
| --- | --- | --- |
| 原厂参考设计 | content/designs/厂商.json | designs 命名空间，按厂商、应用或平台检索，同一方案可归多组 |
| 可独立说明的电路 | content/blocks/短名/index.md，可选同目录 schematic.svg | blocks 使用短名，编号是稳定身份 |
| 芯片型号 | 从原厂板卡 partLinks、参考设计 devices 生成 | chips 按厂商和完整型号建档，uses-chip 指向芯片 |
| 器件类别或具体订货号 | content/components/短名.json | components 使用短名 |
| PDF 直链 | content/pdfs/短名.json，只填 title 和 url | 可单独发布，pdfs 中写短名 |
| 文献的某个版本 | content/sources/短名.json | citations 中写 id 和 locator，可选 page 和 purpose |
| 资料介绍、整板工程、仿真、工具 | content/resources/主题/短名.md | related 使用其他资源短名 |
| 未整理原件与内部笔记 | local/inbox/ 和 local/notes/ | 不写入公开记录 |

同一份文献只建一条书目。多个项目可各自引用不同页码。新修订版单独建档。器件、文献和电路使用各自的 ID 空间，例如 circuits:led 是电路，components:led 是器件类别。资源文件名跨子目录唯一。不要因修改标题或领域而改动短名。

## 技术领域

每个电路至少一个领域。第一项是主领域，建议再选零至两个直接相关的领域。按解决的工程问题归类，不把所有出现的关键词都变成领域。资料和器件可多选。书目通过使用它的条目进入知识网络。

| 领域 ID | 中文 | 英文 | 收录边界 |
| --- | --- | --- | --- |
| electronics | 基础电子 | Electronics | 电阻网络、基本元件、欧姆定律和读图。 |
| analog | 模拟电路 | Analog | 增益、偏置、信号调理与模拟前端。 |
| digital | 数字电路 | Digital | 逻辑电平、组合逻辑、时序与可编程逻辑。 |
| power | 电源设计 | Power | 稳压、电源转换、供电树、电池与能量管理。 |
| mcu | 微控制器 | Microcontrollers | 片上外设、时钟、复位和最小系统。 |
| soc | 处理器与 SoC | Processors & SoC | 处理器、系统芯片、外部存储及启动链路。 |
| interfaces | 通信接口 | Interfaces | 有线物理接口、总线连接与通信协议。 |
| wireless | 无线通信 | Wireless | 无线链路、网络接入和无线协议。射频匹配另标射频与天线。 |
| sensors | 传感器 | Sensors | 传感原理、采集、校准与误差补偿。 |
| drives | 电机与驱动 | Motors & Drivers | 电机控制、负载驱动、功率开关与执行器。 |
| signal | 信号处理 | Signal Processing | 采样、滤波、频域分析与数字信号算法。 |
| rf | 射频与天线 | RF & Antennas | 阻抗匹配、射频前端、馈线与天线。 |
| pcb | PCB 设计 | PCB Design | 层叠、布局布线、回流和信号完整性。 |
| emc | EMC 与 ESD | EMC & ESD | 辐射、传导、抗扰度、瞬态与静电防护。 |
| firmware | 嵌入式软件 | Firmware | 驱动程序、启动代码、固件升级和外设配置。 |
| rtos | 实时操作系统 | RTOS | 任务调度、同步、实时约束和中断协作。 |
| test | 测试与测量 | Test & Measurement | 量测方法、仪器、调试、工装和验证流程。 |
| dfm | 生产制造 | Manufacturing | 可制造性、装配、焊接、良率与生产测试。 |
| edge-ai | AI 硬件与边缘计算 | Edge AI | 推理硬件、端侧模型部署和算力约束。仅使用 AI 写作时不标。 |

## 标签字典

结构化字段使用数组。字典项写稳定 ID，中文、英文和别名用于展示或检索。例如 RS-485 放接口，Modbus RTU 放协议。芯片厂商与文献发布者分开存放。

### 接口 · interfaces

`i2c` I²C、`spi` SPI、`uart` UART、`rs485` RS-485、`rs232` RS-232、`can` CAN、`usb` USB、`usb-c` USB Type-C、`ethernet` Ethernet、`i2s` I²S、`swd` SWD、`jtag` JTAG、`gpio` GPIO

### 协议 · protocols

`modbus-rtu` Modbus RTU、`modbus-tcp` Modbus TCP、`canopen` CANopen、`mqtt` MQTT、`ble` Bluetooth LE、`wifi` Wi-Fi、`usb-pd` USB PD、`lorawan` LoRaWAN

### EDA 工具 · eda

`kicad` KiCad、`easyeda` 嘉立创 EDA、`altium` Altium Designer、`ltspice` LTspice、`ngspice` ngspice

### 软件框架 · frameworks

`esp-idf` ESP-IDF、`arduino` Arduino、`freertos` FreeRTOS、`zephyr` Zephyr、`rt-thread` RT-Thread、`stm32cube` STM32Cube、`micropython` MicroPython

### 厂商 · vendors

`espressif` Espressif、`st` STMicroelectronics、`ti` Texas Instruments、`adi` Analog Devices、`nxp` NXP、`microchip` Microchip、`infineon` Infineon

### 资料语言 · languages

`zh-cn` 简体中文、`zh-tw` 繁體中文、`en` English、`ja` 日本語、`de` Deutsch

- **主题词 tags** 只补充已有维度无法表达的概念，如负载效应、截止频率。中英文用一种正式写法，不要并列重复大小写或全半角。未知字段留空，不用猜测。
- **器件 components** 引用器件档案。family 是类别，part 对应实际型号，后者需指定厂商。相同封装或系列不足以推断可替代关系。
- **内容类型** 由所在目录和 section 推导。guides 为资料，projects 为工程，simulation 与 calculators 只放已选定的外部入口。
- **语言** 默认 zh-cn 指本站条目语言，其他语言请显式指定。**可见性与证据分离**，有 draft 字段的条目仅在其值为布尔值 false 时进入网页。独立 PDF 直链目录全部公开。status 目前仅允许 unverified。尚不开放自动授予实测标记。
- **扩充字典** 先查现有 ID 和别名，再增补中英文名称与边界。旧 ID 不复用。不同概念分字段，避免标签拼写变体形成多个筛选项。

## 新增一条电路

1. 从 `templates/block/index.md` 复制到 `content/blocks/英文短名/index.md`。用未占用的 O8OS-BLK-四位数字编号，保留版本。填用途、接线、限制、领域和依据。内容可信、授权允许时再添加 schematic.svg。请不要将来源不明的脚本或 SVG 原样导入。
2. 纯说明电路不写 calculator、inputs、defaults、label 或 unit。可写展示公式 formula。正文写判断依据，自动生成页面、Markdown、JSON 和 AI 索引。现有三个计算器仅绑定原模块。
3. 新器件从 `templates/component/record.json` 建档。新文献从 `templates/resource/source.json` 建档。新工程从 `templates/resource/entry.md` 复制。工程通过 blocks 关联电路，通过 components 关联器件，通过 citations 指向具体文献位置。
4. 资料可公开且通过审查后，将对应条目的 draft 改为 false。先在本地运行 npm test 和 npm run check:site。不要把敏感资料存到内容目录，草稿仍可能进入 Git。

以下仅为工程文件的元数据写法，示意 ID 需先建档才能发布。

```yaml
---
draft: true
section: projects
title: "工程名称"
summary: "用途和使用限制"
domains: [interfaces, mcu]
components: [part-id]
vendors: [espressif]
interfaces: [rs485]
protocols: [modbus-rtu]
eda: [kicad]
frameworks: [esp-idf]
languages: [zh-cn]
tags: [半双工]
blocks: [block-id]
citations:
  - id: manual-revb
    locator: "第 17 页，表 3"
    page: 19
    purpose: "核对模拟输入范围"
related: []
---
```

page 仅用于已确认的 PDF 文件页序。印刷页码和章节写入 locator。详见[同一份手册的多处引用](LIBRARY.md)。

## 目录与数据接口

- /knowledge/ 展示全部领域，已收录领域可进入筛选。/search/ 每页 24 项，同一维度单选，不同维度求交集。筛选结果可分享，例如 /search/?domains=analog&components=resistor。
- /knowledge/components/短名/ 与 /knowledge/sources/短名/ 反查关联。资源写一次 related 即可双向显示；共用标签不等于有工程依赖。
- /knowledge/index.json 包含字典、节点和类型化关系。uses-block、uses-part、cites 均有方向，引用含具体位置。related 为无方向关联，只存一次。
- /knowledge/search.json 是不含完整正文和图纸的公开检索摘要。/resources/index.json 保留原资源目录。/llms.txt 列出电路与资源的 Markdown 路径及原厂设计、PDF 直链。
- 电路保留 /短名.json、/短名.md、可选 /短名.svg，另提供 /blocks/短名/HARDWARE.md。工程资料使用 /resources/短名.md 与 /resources/短名.json。
- 原件分析、OCR、云端编辑和在线仿真不在本版范围。先整理少量真实样本，再决定是否增加分片检索、数据库与后台。
