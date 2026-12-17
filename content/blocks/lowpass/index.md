---
draft: false
code: "O8OS-BLK-0002"
version: "0.1.0"
name: "RC 低通滤波"
en: "RC Low Pass"
category: "信号调理"
intro: "用电阻和电容计算一阶滤波器的截止频率。"
domains: ["analog","signal"]
components: ["resistor","capacitor"]
tags: ["RC","低通滤波","截止频率"]
wiring: "电阻 R 从输入接到输出，电容 C 从输出接地。"
limit: "串联电阻与对地电容组成一阶低通。假设信号源内阻为零，输出端负载阻抗足够高。截止频率处幅值约为通带的 70.7%。"
calculator: "lowpass"
label: "fc"
formula: "fc = 1 / (2πRC)"
inputs: ["R (kΩ)","C (nF)"]
defaults: [10,100]
unit: "Hz"
---

计算时将 kΩ 和 nF 换成 Ω 和 F。保持 R 不变，C 增大一倍，截止频率减半。
