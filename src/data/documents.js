import { pdfs,graph } from './resources.js'
import { termsOf } from './terms.js'

// One row per URL. A manual can apply to a whole family of boards.
const types={
  '用户手册':'manual','应用笔记':'application','数据手册':'datasheet',
  '产品简介':'brief','入门指南':'start','勘误表':'errata','培训':'training',
}
export const pdfGroups=[
  {id:'infineon',title:'Infineon 英飞凌',kind:'vendor'},
  {id:'mps',title:'MPS',kind:'vendor'},
  ...Object.entries(types).map(([title,id])=>({id,title,kind:'document'})),
  {id:'other',title:'其他文献',kind:'document'},
]
export const documents=pdfs.map(item=>{
  const {id,key,title,href}=item
  const boards=graph.links(item).filter(n=>n.section==='boards')
  return {
    key,title,href,
    groups:[...item.vendors,types[item.tags[0]]??'other'],
    terms:[id,...termsOf(item),...boards.map(b=>b.title)].join(' '),
    ...(boards.length?{
      relatedUrl:boards.length===1?boards[0].detail:'/boards/?linked='+encodeURIComponent(key),
      relatedLabel:boards.length===1?boards[0].title:boards[0].title+' 等 '+boards.length+' 块板卡',
    }:{}),
  }
})
