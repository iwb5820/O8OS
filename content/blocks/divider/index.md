---
draft: false
code: "O8OS-BLK-0001"
version: "0.1.0"
name: "电阻分压"
en: "Voltage Divider"
category: "电阻网络"
intro: "改变下臂负载，观察输出电压的变化。"
domains: ["electronics","analog"]
components: ["resistor"]
tags: ["分压","负载效应"]
wiring: "R1 从输入接到输出，R2 从输出接地。外接纯电阻负载 RL 时，它与 R2 并联。"
limit: "假设输入为理想直流电源。接入 ADC 前还要核对输入电压范围、允许源阻抗和采样时间。这里未计入元件公差和温漂。"
note: "空载时，输出电压由两只电阻的比例决定。接入负载后，需将负载电阻与 R2 并联再计算。"
calculator: "divider"
label: "Vout"
formula: "Vout = Vin × R2 / (R1 + R2)"
inputs: ["Vin (V)","R1 (kΩ)","R2 (kΩ)"]
defaults: [5,10,20]
unit: "V"
---

空载时 Req = R2。接入负载后，Req = R2 × RL / (R2 + RL)。以 Req 代替空载公式中的 R2。
