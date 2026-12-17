import fs from 'node:fs'
fs.mkdirSync('public',{recursive:true})
const parts=[
['divider','电阻分压','电平转换','空载时，输出电压由两只电阻的比例决定。接入负载后，需将负载电阻与 R2 并联再计算。','Vin (V),R1 (kΩ),R2 (kΩ)',5,10,20,'Vout = Vin × R2 / (R1 + R2)','V'],
['lowpass','RC 低通滤波','信号调理','串联电阻与对地电容组成一阶低通。假设信号源内阻为零，输出端负载阻抗足够高。截止频率处幅值约为通带的 70.7%。','R (kΩ),C (nF)',10,100,null,'fc = 1 / (2πRC)','Hz'],
['led','LED 限流','指示电路','按给定正向压降估算串联电阻。选型时检查供电上限、最低正向压降和电阻功耗。','Vin (V),Vf (V),I (mA)',3.3,2,5,'R = (Vin − Vf) / I','Ω']]
const save=(p,s)=>fs.writeFileSync('public/'+p,s)
save('llms.txt','# O8OS\n\n'+parts.map(([id,n])=>'- ['+n+'](/'+id+'.md)').join('\n'))

for(const [i,[id,n,cat,note,labels,a,b,c,f,u]] of parts.entries()){
const svg=`<svg viewBox="0 0 340 155" fill="none" stroke="currentColor" stroke-width="2"><path d="M32 48H95l5 -9 10 18 10 -18 10 18 10 -18 10 18 5 -9H${i===2?209:305}"/>${i===2?'<path d="M209 35L231 48 209 61Z M231 35V61 M231 48H304 M226 30l15 -15h-7m7 0v7 M241 35l15 -15h-7m7 0v7"/>':'<circle cx="224" cy="48" r="3" fill="currentColor"/><path d="M224 48V72 '+(i?'M207 72H241 M207 81H241 M224 81':'l-8 4 16 8 -16 8 16 8 -8 4')+'V120 M209 120H239 M214 126H234 M220 132H228"/>'}<circle cx="28" cy="48" r="4"/><circle cx="309" cy="48" r="4"/><g stroke="none" fill="currentColor" font-family="monospace" font-size="13"><text x="16" y="73">VIN</text><text x="110" y="25">${i?'R':'R1'}</text><text x="285" y="73">${i===2?'GND':'OUT'}</text><text x="245" y="95">${['R2','C','LED'][i]}</text></g></svg>`
save(id+'.md','# '+n+'（草稿，未实测）\n\n'+note+'\n\n'+f+'\n\n![原理图](/'+id+'.svg)')
save(id+'.svg',svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '))
save(id+'.json',JSON.stringify({id,name:n,status:'unverified',note,inputs:labels.split(','),defaults:[a,b,c].filter(Boolean),formula:f,unit:u,diagram:'/'+id+'.svg'},null,2))
}
