import { z } from 'astro/zod'
import { external, read } from './catalog.js'
import { dictionaries, list, slug, text, termName } from './terms.js'

const link = external.refine(value => {
  if (!value) return false
  const url = new URL(value)
  return !url.search && !url.hash
}, '请使用无跟踪参数的公开方案页')
const group = z.object({
  title:text, kind:z.enum(['application','platform']), source:link,
  domains:list(z.enum(Object.keys(dictionaries.domains))),
}).strict()
const positive=z.number().positive()
const range=z.tuple([positive,positive]).refine(([min,max])=>min<=max)
const power=z.object({
  group:slug,kind:z.enum(['AC','DC']),topology:text,
  input:range.optional(),universal:z.literal(true).optional(),
  outputs:z.array(positive).nonempty().optional(),range:range.optional(),multi:z.literal(true).optional(),
  amps:positive.optional(),watts:positive.optional(),isolation:z.enum(['yes','no']).optional(),
}).strict().refine(p=>p.input?!p.universal:p.kind==='AC'&&p.universal,'请明确输入范围')
  .refine(p=>[p.outputs,p.range,p.multi].filter(Boolean).length===1,'请明确输出形式')
  .refine(p=>!p.amps||(!p.multi&&(!p.outputs||p.outputs.length===1)),'多路或多档输出需分开核对电流')
const record = z.object({
  id:slug, title:text, url:link, groups:list(slug).refine(a=>a.length>0),
  parts:list(text), devices:list(text), power:power.optional(),
}).strict()
const catalog = z.object({
  vendor:z.enum(Object.keys(dictionaries.vendors)),
  groups:z.record(slug,group), items:z.array(record),
}).strict()

// A design may belong to multiple branches of a vendor's public directory.
export function buildDesigns(files){
  const groups=[], items=[], urls=new Set(), ids=new Set()
  for(const [path,file] of Object.entries(files)){
    const data=read(catalog,file,path)
    const prefix=data.vendor+'-'
    const vendor=termName('vendors',data.vendor)
    for(const [id,group] of Object.entries(data.groups)){
      const key=prefix+id
      if(groups.some(g=>g.id===key))throw Error(path+' 重复分组 '+key)
      groups.push({id:key,...group,vendor})
    }
    for(const row of data.items){
      const id=prefix+row.id
      const href=new URL(row.url).href
      if(ids.has(id)||urls.has(href))throw Error(path+' 重复方案 '+id)
      ids.add(id)
      urls.add(href)
      const categories=row.groups.map(key=>{
        if(!Object.hasOwn(data.groups,key))throw Error(id+' 缺少分组 '+key)
        return data.groups[key]
      })
      if(row.devices.some(name=>!row.parts.includes(name)))throw Error(id+' 芯片未列入原厂器件表')
      if(row.power&&!row.groups.includes(row.power.group))throw Error(id+' 电源参数缺少来源分组')
      const profile=row.power?{...row.power,source:data.groups[row.power.group].source}:undefined
      const summary=[vendor,...categories.map(c=>c.title)].join(' · ')
      items.push({id,title:row.title,section:'designs',href,summary,
        vendors:[data.vendor],domains:[...new Set(categories.flatMap(c=>c.domains))],
        groups:row.groups.map(key=>prefix+key),parts:row.parts,devices:row.devices,power:profile})
    }
  }
  return {items,groups}
}
