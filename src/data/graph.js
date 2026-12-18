import { labels, termsOf } from './terms.js'

// Resolve each explicit edge once. Reverse links are built here, not scanned per page.
export function buildGraph(entries,sectionTitles) {
  const nodes=new Map()
  const adjacent=new Map()
  const edges=[]
  const counts={}
  for(const item of entries){
    const {id,title,href,section}=item
    const key=section+':'+id
    if(nodes.has(key))throw Error('重复节点 '+key)
    item.key=key
    nodes.set(key,{key,title,href,section,...(item.detail?{detail:item.detail}:{})})
    adjacent.set(key,new Map())
    for(const d of item.domains??[])counts[d]=(counts[d]??0)+1
  }
  const resourceKeys=new Map(entries.filter(x=>x.blocks).map(x=>[x.id,x.key]))
  function connect(from,to,type,location){
    if(!nodes.has(to))throw Error(from+' 引用了不存在或尚未公开的条目 '+to)
    edges.push({from,to,type,...location})
    adjacent.get(from).set(to,nodes.get(to))
    const reverse=adjacent.get(to)
    if(location){
      if(!reverse.has(from)) reverse.set(from,{...nodes.get(from),locations:[]})
      reverse.get(from).locations.push(location)
    }else reverse.set(from,nodes.get(from))
  }
  for(const item of entries){
    for(const id of item.boardIds??[])connect('boards:'+id,item.key,'uses-chip')
    for(const id of item.designIds??[])connect('designs:'+id,item.key,'uses-chip')
    for(const id of item.blocks??[])connect(item.key,'circuits:'+id,'uses-block')
    for(const id of item.pdfs??[])connect(item.key,'pdfs:'+id,'links-pdf')
    for(const id of item.components??[])connect(item.key,'components:'+id,'uses-part')
    for(const {id,locator,page,purpose} of item.citations??[])connect(item.key,'sources:'+id,'cites',{locator,page,purpose})
    for(const id of item.related??[])if(item.id<id)connect(item.key,resourceKeys.get(id),'related')
  }
  const links=item=>[...adjacent.get(item.key).values()]
  const results=entries.map(item=>{
    const {key,summary}=item
    const extras=[item.id,sectionTitles[item.section],item.en,item.category,item.formula,item.wiring,item.power?.topology,item.power?.kind,
      item.parts?.join(' '),...(item.assets??[]).map(a=>a.type+' '+a.title),item.note,item.limit,item.code,item.inputs?.join(' '),item.source,...(item.files??[]).map(file=>file.title),
      ...(item.citations??[]).flatMap(c=>[c.locator,c.purpose]),...termsOf(item)]
    if(item.section==='pdfs'){
      for(const linked of links(item))if(linked.section==='boards')extras.push(linked.title)
    }
    for(const id of item.pdfs??[])extras.push(nodes.get('pdfs:'+id).title)
    for(const c of item.components??[])extras.push(nodes.get('components:'+c).title)
    for(const c of item.citations??[])extras.push(c.title,c.edition,c.format,c.publisher)
    return {...nodes.get(key),summary,...(item.categories?{categories:item.categories,...(item.parts.length?{chips:item.parts}:{})}:{}),...Object.fromEntries(Object.entries(labels(item)).filter(([,a])=>a.length)),
      neighbors:[...adjacent.get(key).keys()],terms:extras.filter(Boolean).join(' ')}
  })
  return {nodes:[...nodes.values()],edges,links,counts,results}
}
