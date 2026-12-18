import { termName } from './terms.js'

export function chipId(vendor, model){
  const slug=model.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
  if(!slug) throw Error('缺少可用型号 '+model)
  return vendor+'-'+slug
}

// Only explicit component relationships count. Design reference numbers
// and EV board codes can appear alongside chips in a vendor's parts field.
export function buildChips(boards, designs){
  const chips=new Map()
  function attach(item,model,source){
    const vendor=item.vendors[0]
    const id=chipId(vendor,model)
    if(!chips.has(id)){
      chips.set(id,{id,title:model,section:'chips',vendors:[vendor],
        href:'/chips/'+id+'/',source,boardIds:[],designIds:[]})
    }
    const chip=chips.get(id)
    if(chip.title!==model||chip.vendors[0]!==vendor)throw Error('型号路径冲突 '+id)
    if(source && chip.source && chip.source!==source)throw Error('型号来源冲突 '+model)
    if(source)chip.source=source
    const ids=item.section==='boards'?chip.boardIds:chip.designIds
    if(!ids.includes(item.id))ids.push(item.id)
  }
  for(const b of boards)for(const [name,url] of b.partLinks)attach(b,name,url)
  for(const d of designs)for(const name of d.devices)attach(d,name)
  const count=c=>c.boardIds.length+c.designIds.length
  return [...chips.values()].sort((a,b)=>count(b)-count(a)||a.id.localeCompare(b.id)).map(c=>({
    ...c,summary:[termName('vendors',c.vendors[0]),c.boardIds.length&&c.boardIds.length+' 款评估板',
      c.designIds.length&&c.designIds.length+' 项参考设计'].filter(Boolean).join(' · ')
  }))
}
