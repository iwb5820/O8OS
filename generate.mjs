import fs from 'node:fs'
fs.mkdirSync('public',{recursive:true})
const parts=[
['divider','电阻分压','电平转换','空载时，输出电压由两只电阻的比例决定。接入负载后，需将负载电阻与 R2 并联再计算。','Vin (V),R1 (kΩ),R2 (kΩ)',5,10,20,'Vout = Vin × R2 / (R1 + R2)','V'],
['lowpass','RC 低通滤波','信号调理','串联电阻与对地电容组成一阶低通。假设信号源内阻为零，输出端负载阻抗足够高。截止频率处幅值约为通带的 70.7%。','R (kΩ),C (nF)',10,100,null,'fc = 1 / (2πRC)','Hz'],
['led','LED 限流','指示电路','按给定正向压降估算串联电阻。选型时检查供电上限、最低正向压降和电阻功耗。','Vin (V),Vf (V),I (mA)',3.3,2,5,'R = (Vin − Vf) / I','Ω']]
const save=(p,s)=>fs.writeFileSync('public/'+p,s)
save('llms.txt','# O8OS\n\n'+parts.map(([id,n])=>'- ['+n+'](/'+id+'.md)').join('\n'))
let cards=''
for(const [i,[id,n,cat,note,labels,a,b,c,f,u]] of parts.entries()){
const svg=`<svg viewBox="0 0 340 155" fill="none" stroke="currentColor" stroke-width="2"><path d="M32 48H95l5 -9 10 18 10 -18 10 18 10 -18 10 18 5 -9H${i===2?209:305}"/>${i===2?'<path d="M209 35L231 48 209 61Z M231 35V61 M231 48H304 M226 30l15 -15h-7m7 0v7 M241 35l15 -15h-7m7 0v7"/>':'<circle cx="224" cy="48" r="3" fill="currentColor"/><path d="M224 48V72 '+(i?'M207 72H241 M207 81H241 M224 81':'l-8 4 16 8 -16 8 16 8 -8 4')+'V120 M209 120H239 M214 126H234 M220 132H228"/>'}<circle cx="28" cy="48" r="4"/><circle cx="309" cy="48" r="4"/><g stroke="none" fill="currentColor" font-family="monospace" font-size="13"><text x="16" y="73">VIN</text><text x="110" y="25">${i?'R':'R1'}</text><text x="285" y="73">${i===2?'GND':'OUT'}</text><text x="245" y="95">${['R2','C','LED'][i]}</text></g></svg>`
save(id+'.md','# '+n+'（草稿，未实测）\n\n'+note+'\n\n'+f+'\n\n![原理图](/'+id+'.svg)')
save(id+'.svg',svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '))
save(id+'.json',JSON.stringify({id,name:n,status:'unverified',note,inputs:labels.split(','),defaults:[a,b,c].filter(Boolean),formula:f,unit:u,diagram:'/'+id+'.svg'},null,2))
cards+=`<article id="${id}"><div class="grid">${svg}</div><section><small>0${i+1}　/　${cat}</small><h2>${n}</h2><p>${note}</p><details><summary>参数计算　＋</summary><code>${f}</code>${labels.split(',').map((l,j)=>'<label>'+l+'<input type="number" step="any" value="'+[a,b,c][j]+'"></label>').join('')}<output data-unit="${u}"></output></details><footer><a href="/${id}.md" download>Markdown ↓</a><a href="/${id}.json">JSON ↗</a><a href="/${id}.svg" download>SVG ↓</a></footer></section></article>`
}
fs.writeFileSync('src/pages/index.astro',`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>O8OS · 电路模块库</title><style is:global>
*{box-sizing:border-box}body{margin:auto;width:min(1120px,90%);background:#f6f7f2;color:#122e29;font:16px system-ui}nav,footer,label{display:flex;align-items:center;gap:22px}nav{padding:22px 0;border-bottom:1px solid #ccd6cf}b{font:bold 30px monospace;letter-spacing:-2px;margin-right:auto}a{color:inherit;text-decoration:none;font-size:14px}a:hover,summary{color:#00755b}header{padding:64px 0 38px}small,code,output{font:14px monospace;color:#00755b}h1{font-size:clamp(36px,5vw,62px);letter-spacing:-2px;margin:14px 0}p{color:#52635d;line-height:1.8;font-size:15px}input{padding:13px;border:1px solid #bacac2;border-radius:7px;font:inherit;width:100%}#q{max-width:520px;margin-top:12px;padding:16px}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(310px,100%),1fr));gap:20px;align-items:start;margin:18px 0 60px}article{background:white;border:1px solid #dae1dc;border-radius:14px;overflow:hidden}.grid{background:radial-gradient(#366057 1px,transparent 1px) 0 0/16px 16px,#0c322d;color:#92ffd1;padding:16px}section{padding:24px}h2{margin:10px 0}section p{min-height:110px}summary{cursor:pointer;font-weight:bold}footer{border-top:1px solid #dee6df;padding-top:18px;margin-top:22px}label{justify-content:space-between;margin:8px 0}label input{width:50%;padding:6px}code,output{display:block;margin:18px 0}output{font-size:22px}
</style><nav><b>O8OS</b><a href="#library">电路模块</a><a href="/llms.txt">AI 索引 ↗</a></nav><header><small>O8OS　/　CIRCUIT LIBRARY</small><h1>电路模块库</h1><p>查看原理图，调整参数，下载工程师和 AI 都能读取的设计资料。</p><input id="q" type="search" placeholder="搜索模块，例如 RC、分压、LED" aria-label="搜索模块"></header><small id="library">基础电路　/　设计草稿 · 均未实测</small><main>${cards}</main><p id="empty" hidden>未找到匹配的模块，请换个关键词。</p><script is:inline>
const cards=[...document.querySelectorAll('article')]
q.oninput=()=>{for(const el of cards)el.hidden=!(el.id+el.textContent).toLowerCase().includes(q.value.trim().toLowerCase());document.querySelector('#empty').hidden=cards.some(x=>!x.hidden)}
cards.forEach((el,i)=>{
const out=el.querySelector('output')
el.oninput=()=>{const v=[...el.querySelectorAll('input')].map(x=>x.valueAsNumber),[a,b,c]=v,r=[a*c/(b+c),1e6/(2*Math.PI*a*b),1000*(a-b)/c][i];out.value=v.every(x=>x>0)&&r>0&&isFinite(r)?Number(r.toPrecision(5))+' '+out.dataset.unit:'请输入正数，LED 需 Vin > Vf'}
el.oninput()})
</script></html>`)


