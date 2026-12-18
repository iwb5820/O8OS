import { z } from 'astro/zod'
import { external, read } from './catalog.js'
import { slug, text } from './terms.js'

// Editors opt in by placing only a title and a public URL in content/pdfs/.
const pdf = z.object({title:text, url:external.refine(Boolean,'缺少原厂链接')}).strict()

export function buildPdfs(records){
  const seen=new Set()
  return Object.entries(records).map(([key,record])=>{
    const path='content/pdfs/'+key+'.json'
    const id=read(slug,key,path)
    const {title,url}=read(pdf,record,path)
    const target=new URL(url)
    for(const name of target.searchParams.keys()){
      if(/^(_gl$|_ga(?:_|$)|utm_)/i.test(name))throw Error(path+'：请先移除跟踪参数 '+name)
    }
    if(seen.has(target.href))throw Error(path+'：PDF 链接已收录')
    seen.add(target.href)
    return {id,title,section:'pdfs',href:target.href,summary:''}
  }).sort((a,b)=>a.title.localeCompare(b.title,'zh-CN',{numeric:true}))
}
