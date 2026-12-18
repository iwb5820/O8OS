import {copyText} from './clipboard.js'
import {matchesPower,describePower,describeRequest} from './power.js'

const el=id=>document.getElementById(id)
const form=el('power')
const rows=[...document.querySelectorAll('[data-power]')].map(node=>[node,JSON.parse(node.dataset.power)])
const inputs=[...form.querySelectorAll('input,select')]
function render(update=true){
  const values=Object.fromEntries(new FormData(form))
  const invalid=inputs.some(i=>!i.validity.valid || (i.type==='number' && i.value && !(i.valueAsNumber>0)))
  const notice=invalid?'请填写大于零的数字，或留空。':
    values.kind==='AC'&&values.vin?'原厂仅标注“全电压范围”的方案没有明确输入上下限。清空输入电压可查看这些方案。':''
  el('notice').hidden=!notice
  el('notice').textContent=notice
  el('status').textContent=''
  el('power-context').hidden=true
  el('copy-link').disabled=invalid
  let count=0
  for(const [node,p] of rows){
    node.hidden=invalid||!matchesPower(p,values)
    if(!node.hidden)count++
  }
  el('total').textContent=invalid?'请检查条件':count+' 项方案'
  el('none').hidden=invalid||count>0
  el('copy-power').disabled=invalid||count===0
  if(update&&!invalid){
    const params=new URLSearchParams(Object.entries(values).filter(([,v])=>v))
    history.replaceState(null,'',location.pathname+(params.size?'?'+params:''))
  }
}
function restore(){
  const params=new URLSearchParams(location.search)
  for(const i of inputs)i.value=params.get(i.name)||''
  render(false)
}
form.onsubmit=e=>{e.preventDefault();render()}
form.oninput=()=>render()
el('reset-power').onclick=()=>{form.reset();render()}
const copy=text=>copyText(text,el('power-context'),el('status'))
el('copy-link').onclick=()=>copy(location.href)
el('copy-power').onclick=()=>{
  const query=Object.fromEntries(new FormData(form))
  const list=rows.filter(([node])=>!node.hidden).map(([node,p])=>{
    const link=node.querySelector('h3 a')
    return [link.textContent.replace(/ ↗$/,''),describePower(p),link.href,'参数出处 '+p.source].join('\n')
  })
  copy(['电源方案初筛 · '+describeRequest(query),location.href,
    '请核对原厂工况和适用范围。以下是整套参考设计的参数，未实测。— 表示未知，请勿补猜。',...list].join('\n\n'))
}
window.addEventListener('popstate',restore)
restore()
