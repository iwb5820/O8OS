import models from '../../content/boards/infineon.json' with {type:'json'}
import entries from '../../content/boards/ifx-boards.json' with {type:'json'}
import {z} from 'astro/zod'
import {read} from './catalog.js'
import {text,slug,list} from './terms.js'

const record=z.object({
  parts:z.array(z.tuple([text,text.regex(/^https:\/\/www\.infineon\.com\/part\/[a-zA-Z0-9+_.-]+$/)])),
  pdfs:list(slug),
  assets:z.array(z.object({
    type:text,title:text,section:z.enum(['documents','design-resources']),restricted:z.boolean().optional()
  }).strict())
}).strict()

export const partLookup=new Map()
const ids=new Set(models)
for(const name of Object.keys(entries))if(!ids.has(name))throw Error('未知评估板 '+name)
export const boards=models.map(title=>{
  if(!/^[a-z0-9._+-]+$/i.test(title))throw Error('请检查评估板型号 '+title)
  const id='infineon-'+title.toLowerCase().replace(/[^a-z0-9]+/g,'-')
  const entry=Object.hasOwn(entries,title)?read(record,entries[title],title):null
  const {parts,assets,pdfs}=entry??{parts:[],assets:[],pdfs:[]}
  for(const [name] of parts){
    if(!partLookup.has(name))partLookup.set(name,[])
    partLookup.get(name).push(title)
  }
  const categories=[
    parts.length&&'关联器件',pdfs.length&&'配套 PDF',
    assets.some(a=>a.section==='design-resources')&&'设计资源',
    assets.some(a=>a.section==='documents')&&'原厂文档',
    ...['PCB 设计文件','仿真模型','嵌入式软件','开发工具'].filter(name=>assets.some(a=>a.type===name)),
  ].filter(Boolean)
  return {id,title,section:'boards',vendors:['infineon'],
    href:'https://www.infineon.cn/evaluation-board/'+title,
    detail:entry?'/boards/'+id+'/':undefined,
    summary:['英飞凌',parts.length&&parts.length+' 个器件',pdfs.length&&pdfs.length+' 份配套 PDF',assets.length&&assets.length+' 项原厂资料'].filter(Boolean).join(' · '),categories,parts:parts.map(([name])=>name),
    partLinks:parts,assets,pdfs}
})
