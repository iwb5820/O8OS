// Static response formatters. No file writes: retired items disappear on the next Astro build.
import { fileTypes } from './catalog.js'
import { pageLink } from './citations.js'
import { labels, termName } from './terms.js'

export function jsonRecord(item,links) {
  const {Content,svg,keywords,...record}=item
  return {...record,links,canonical:'https://o8os.com'+item.href}
}

export function markdown(item,links,defaults=true) {
  const {title,code,version,summary,href,diagram,wiring,limit,note,formula,method,body,source,license}=item
  const lines=['# '+title, [code,version&&'v'+version,item.status==='unverified'?'草稿 · 未实测':null,license&&'许可 '+license].filter(Boolean).join(' · '),
    'https://o8os.com'+href,summary]
  for(const [field,values] of Object.entries(labels(item)))if(values.length){
    lines.push(field+' · '+values.map(v=>termName(field,v)).join(' / '))
  }
  if(source)lines.push('原站 '+source)
  if(item.files?.length)lines.push('## 工程文件',...item.files.map(f=>fileTypes[f.kind]+' · '+f.title+' · '+f.url))
  if(wiring)lines.push('## 接线',wiring)
  if(diagram)lines.push('![接线示意]('+diagram+')')
  if(limit)lines.push('## 适用条件',limit)
  if(note&&note!==limit)lines.push(note)
  if(formula)lines.push('## 计算依据',formula+(item.calculator==='divider'?'（空载）':''))
  if(defaults&&item.inputs?.length)lines.push('默认算例 · '+item.inputs.map((key,i)=>key+' = '+item.defaults[i]).join('，'))
  lines.push(method||body)
  if(item.citations?.length)lines.push('## 出处',...item.citations.map(c=>[c.title,c.publisher,c.edition,c.locator,c.purpose,pageLink(c)??c.url].filter(Boolean).join(' · ')))
  if(links.length)lines.push('## 关联',...links.map(l=>'- ['+l.title+']('+new URL(l.href,'https://o8os.com').href+')'))
  return lines.filter(Boolean).join('\n\n')+'\n'
}
