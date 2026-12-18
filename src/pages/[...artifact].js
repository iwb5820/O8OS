import { boardRecord,boardMarkdown } from '../data/board-export.js'
import { modules } from '../data/modules.js'
import { graph,resources,components,references,pdfs,designs,boards } from '../data/resources.js'
import { taxonomy } from '../data/terms.js'
import { markdown,jsonRecord } from '../data/exports.js'

export function getStaticPaths(){
  const paths=[]
  const add=(artifact,body,type='application/json')=>{
    paths.push({params:{artifact},props:{body:typeof body==='string'?body:JSON.stringify(body),type}})
  }
  const llms=['# O8OS','','[按条件筛选电源](/designs/power/) · [芯片库](/chips/) · [工具箱](/tools/)','[资源目录](/resources/index.json) · [分类和关联](/knowledge/index.json)','']
  for(const m of [...modules,...resources]){
    const base=m.section==='circuits'?m.id:'resources/'+m.id
    if(base==='resources/index')throw Error('资源短名 index 与目录冲突')
    const links=graph.links(m)
    const md=markdown(m,links)
    add(base+'.json',jsonRecord(m,links))
    add(base+'.md',md,'text/markdown')
    if(m.section==='circuits')add('blocks/'+m.id+'/HARDWARE.md',md,'text/markdown')
    if(m.svg)add(base+'.svg',m.svg,'image/svg+xml')
    llms.push('- ['+m.title+'](/'+base+'.md)')
  }
  if(designs.length)llms.push('','## 原厂参考设计','',...designs.map(item=>'- ['+item.title+']('+item.href+') · '+item.summary))
  if(pdfs.length)llms.push('','## PDF 文献','',...pdfs.map(item=>'- ['+item.title+']('+item.href+')'))
  const docs=new Map(pdfs.map(p=>[p.id,p]))
  for(const board of boards){
    if(!board.detail)continue
    const data=boardRecord(board,docs)
    add('boards/'+board.id+'.json',data)
    add('boards/'+board.id+'.md',boardMarkdown(data),'text/markdown')
  }
  if(boards.length)llms.push('','## 英飞凌评估板','',...boards.map(item=>'- ['+item.title+']('+item.href+')'+(item.detail?' · [配套资料]('+item.detail+') · [Markdown](/boards/'+item.id+'.md)':'')))
  add('llms.txt',llms.join('\n')+'\n','text/plain')
  add('knowledge/index.json',{version:1,taxonomy,nodes:graph.nodes,edges:graph.edges,components,references})
  add('knowledge/search.json',graph.results)
  add('chips/index.json',graph.results.filter(item=>item.section==='chips'))
  return paths
}

export function GET({props}){
  return new Response(props.body,{headers:{'Content-Type':props.type+'; charset=utf-8'}})
}
