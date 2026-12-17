import divider from '../public/divider.json'
import lowpass from '../public/lowpass.json'
import led from '../public/led.json'

export const modules = [
  { ...divider, en:'Voltage Divider', category:'电阻网络', label:'Vout',
    intro:'改变下臂负载，观察输出电压的变化。',
    wiring:'R1 从输入接到输出，R2 从输出接地。外接纯电阻负载 RL 时，它与 R2 并联。',
    limit:'假设输入为理想直流电源。接入 ADC 前还要核对输入电压范围、允许源阻抗和采样时间。这里未计入元件公差和温漂。',
    method:'空载时 Req = R2。接入负载后，Req = R2 × RL / (R2 + RL)。以 Req 代替空载公式中的 R2。'},
  { ...lowpass, en:'RC Low Pass', category:'信号调理', label:'fc',
    intro:'用电阻和电容计算一阶滤波器的截止频率。',
    wiring:'电阻 R 从输入接到输出，电容 C 从输出接地。',
    limit:lowpass.note, method:'计算时将 kΩ 和 nF 换成 Ω 和 F。保持 R 不变，C 增大一倍，截止频率减半。'},
  { ...led, en:'LED Resistor', category:'指示电路', label:'R',
    intro:'根据供电、正向压降和目标电流估算串联电阻。',
    wiring:'电源正端经限流电阻 R 接 LED 阳极，阴极接地。',
    limit:led.note, method:'电阻承担的压降是 Vin − Vf。将目标电流从 mA 换算为 A 后，用压降除以电流。结果是理论阻值，未按标准阻值取整。'}
]
