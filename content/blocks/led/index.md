---
draft: false
code: "O8OS-BLK-0003"
version: "0.1.0"
name: "LED 限流"
en: "LED Resistor"
category: "指示电路"
intro: "根据供电、正向压降和目标电流估算串联电阻。"
domains: ["electronics","drives"]
components: ["led","resistor"]
tags: ["限流","正向压降"]
wiring: "电源正端经限流电阻 R 接 LED 阳极，阴极接地。"
limit: "按给定正向压降估算串联电阻。选型时检查供电上限、最低正向压降和电阻功耗。"
calculator: "led"
label: "R"
formula: "R = (Vin − Vf) / I"
inputs: ["Vin (V)","Vf (V)","I (mA)"]
defaults: [3.3,2,5]
unit: "Ω"
---

电阻承担的压降是 Vin − Vf。将目标电流从 mA 换算为 A 后，用压降除以电流。结果是理论阻值，未按标准阻值取整。
