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
const record = z.object({
  id:slug, title:text, url:link, groups:list(slug).refine(a=>a.length>0),
  parts:list(text),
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
      const summary=[vendor,...categories.map(c=>c.title)].join(' · ')
      items.push({id,title:row.title,section:'designs',href,summary,
        vendors:[data.vendor],domains:[...new Set(categories.flatMap(c=>c.domains))],
        groups:row.groups.map(key=>prefix+key),parts:row.parts})
    }
  }
  return {items,groups}
}
