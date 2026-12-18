import { z } from 'astro/zod'
import taxonomy from '../../content/taxonomy.json' with {type:'json'}
export { taxonomy }
export const text=z.string().trim().min(1)
export const slug=text.regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, '短名须为小写英文、数字与短横线')
export const list=item=>z.array(item).refine(values=>new Set(values.map(v=>v.normalize('NFKC').toLowerCase())).size===values.length,'重复标签').default([])
export const dictionaries={domains:taxonomy.domains,...taxonomy.terms}
export const dimensions={
  ...Object.fromEntries(Object.entries(dictionaries).map(([key,dict])=>[key,
    list(z.enum(Object.keys(dict))).default(key==='languages'?['zh-cn']:[])
  ])),
  tags:list(text.max(60)), components:list(slug), pdfs:list(slug),
}
export const citation=z.object({id:slug,locator:text,page:z.number().int().positive().optional(),purpose:text.optional()}).strict()
export const termName=(key,value)=>dictionaries[key]?.[value]?.label ?? value
export function labels(item){
  return Object.fromEntries(Object.keys(taxonomy.labels).map(k=>[k,item[k]??[]]))
}
export function termsOf(item){
  return Object.entries(labels(item)).flatMap(([key,values])=>values.flatMap(v=>{
    const term=dictionaries[key]?.[v]
    return [v,term?.label,term?.en,...term?.aliases||[]]
  })).filter(Boolean)
}
