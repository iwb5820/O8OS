import { z } from 'astro/zod'
import { dimensions, text, slug, citation } from './terms.js'
import { read, external, reference } from './catalog.js'

// Publication is an explicit editorial action. Test evidence is a separate fact.
const block=z.object({
  ...dimensions, draft:z.literal(false), code:text.regex(/^O8OS-BLK-[0-9]{4,}$/),
  version:text.regex(/^\d+\.\d+\.\d+$/), name:text, en:text.optional(),
  intro:text, wiring:text, limit:text, note:text.optional(), category:text.optional(),
  license:text.default('pending'), citations:z.array(citation).default([]),
  calculator:z.enum(['divider','lowpass','led']).optional(),
  inputs:z.array(text).default([]), defaults:z.array(z.number().positive()).default([]),
  label:text.optional(), formula:text.optional(), unit:text.optional(),
  status:z.literal('unverified').default('unverified'),
}).strict()
const component=z.object({
  ...dimensions,draft:z.literal(false),name:text,en:text.optional(),kind:z.enum(['family','part']),
  url:external, citations:z.array(citation).default([]),
}).omit({components:true}).strict()

export function buildBlocks(files,art){
  const seen=new Set()
  const modules=[]
  for(const [path,page] of Object.entries(files)){
    if(page.frontmatter?.draft!==false) continue
    const id=read(slug,path.split('/').at(-2),path)
    const m=read(block,page.frontmatter,path)
    if(['icon','taxonomy','index','llms','search'].includes(id)||seen.has(id)||seen.has(m.code)) throw Error(path+'：保留短名、重复短名或重复编号')
    seen.add(id);seen.add(m.code)
    if(!m.domains.length)throw Error(path+'：请指定技术领域')
    const n=m.calculator==='lowpass'?2:3
    if(m.calculator && (m.calculator!==id || !m.label || !m.unit || !m.formula || m.inputs.length!==n || m.defaults.length!==n))
      throw Error(path+'：既有计算器契约不匹配')
    if(!m.calculator && (m.inputs.length||m.defaults.length||m.unit||m.label))
      throw Error(path+'：说明类模块无需计算器参数')
    const svg=art[path.replace(/index\.md$/,'schematic.svg')]
    modules.push({...m,id,href:'/blocks/'+id+'/',section:'circuits',title:m.name,summary:m.intro,
      note:m.note??m.limit,method:page.rawContent().trim(),Content:page.Content,
      diagram:svg?'/'+id+'.svg':null,svg})
  }
  return modules.sort((a,b)=>a.code.localeCompare(b.code,'en',{numeric:true}))
}

export function buildParts(records){
  return Object.entries(records).filter(([,r])=>r?.draft===false).map(([key,record])=>{
    const id=read(slug,key,key)
    const part=read(component,record,key)
    if(part.kind==='part' && !part.vendors.length)throw Error(id+'：具体型号须指定厂商')
    return {...part,id,section:'components',title:part.name,summary:part.en||'',href:'/knowledge/components/'+id+'/'}
  })
}

export function resolveCitations(items,sources){
  const records=new Map()
  for(const item of items){
    item.citations=item.citations.map(({id,locator,page,purpose})=>{
      if(!Object.hasOwn(sources,id))throw Error(item.href+'：缺失文献 '+id)
      if(!records.has(id))records.set(id,{id,...read(reference,sources[id],'content/sources/'+id+'.json')})
      return {...records.get(id),locator,page,purpose}
    })
  }
  return [...records.values()].map(s=>({...s,section:'sources',href:'/knowledge/sources/'+s.id+'/',
    summary:[s.format,s.publisher,s.edition].filter(Boolean).join(' · ')}))
}
