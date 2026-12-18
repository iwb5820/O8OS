import { pdfLink } from './pdf-link.js'
import { loadIndex, searchRecords, splitQuery } from './search.js'

const el = id => document.getElementById(id)
const search = el('search')
const size = Number(el('library').dataset.size)
const titles = JSON.parse(el('library').dataset.titles)
const facets = [...document.querySelectorAll('[data-key]')]
const related=new Map()
let page=1, linked='', chip='', records
function restore(){
  const params = new URLSearchParams(location.search)
  chip=el('library').dataset.scope==='boards'?(params.get('chip')||''):''
  linked = params.get('linked') || ''
  page = Math.max(1,parseInt(params.get('page'),10)||1)
  search.value=params.get('q')||''
  for(const f of facets) f.value=params.get(f.dataset.key)||''
  if(facets.some(f=>f.value&&f.closest('details')))el('more').open=true
  if(location.hash==='#search') search.focus()
}
function row(item){
  const anchor=resultLink(item)
  if(!['boards','pdfs'].includes(item.section))return anchor
  const links=item.neighbors.map(key=>related.get(key)).filter(Boolean)
  if(!links.length||item.detail)return anchor
  if(links.length>3){
    const group=document.createElement('div')
    group.className='paired'
    const link=document.createElement('a')
    link.href='/boards/?linked='+encodeURIComponent(item.key)
    link.textContent='查看 '+links.length+' 块关联评估板 →'
    group.append(anchor,link)
    return group
  }
  const group=document.createElement('div')
  group.className='paired'
  group.append(anchor)
  for(const target of links){
    const link=document.createElement('a')
    link.href=target.detail??target.href
    if(!target.detail)link.target='_blank'
    link.rel='noreferrer'
    link.title=target.title
    link.textContent=target.section==='pdfs'?'配套 PDF ↗':target.title+' ↗'
    group.append(link)
  }
  return group
}
function resultLink(item){
  if(item.section==='pdfs')return pdfLink(item)
  const anchor=document.createElement('a')
  anchor.className='row'
  anchor.href=item.detail??item.href
  if(!item.detail&&(item.section==='designs'||item.section==='boards')){anchor.target='_blank';anchor.rel='noreferrer'}
  if(item.section==='circuits') anchor.id=item.key.slice(9)
  const add=(tag,text)=>{
    const child=document.createElement(tag)
    child.textContent=text
    anchor.append(child)
    return child
  }
  add('small',titles[item.section])
  add('b',item.title)
  add('span',item.summary)
  add('small',item.section==='circuits'?'草稿 · 未实测':'')
  add('span','↗').setAttribute('aria-hidden','true')
  return anchor
}
function render(sync=true,move=false){
  if(!records) return
  const terms=splitQuery(search.value)
  const filters=facets.filter(f=>f.value)
  for(const f of facets) f.classList.toggle('active',!!f.value)
  const filtered=records.filter(item=>
    (!chip||item.chips?.includes(chip)) &&
    (!linked||item.neighbors.includes(linked)) &&
    filters.every(f=>f.dataset.key==='section'? item.section===f.value : item[f.dataset.key]?.includes(f.value)))
  const hits=searchRecords(filtered,terms)
  const pages=Math.max(1,Math.ceil(hits.length/size))
  page=Math.min(pages,Math.max(1,page))
  el('results').replaceChildren(...hits.slice((page-1)*size,page*size).map(row))
  el('relation').hidden=!(linked||chip)
  el('relation').textContent=[chip&&'关联器件 · '+chip,linked&&'关联资料 · '+(related.get(linked)?.title||records.find(i=>i.key===linked)?.title||linked)].filter(Boolean).join(' / ')
  el('clear').hidden=!(linked||chip||terms.length||filters.length)
  el('count').textContent=hits.length+' 项'
  el('empty').hidden=hits.length>0
  document.querySelector('.pager').hidden=pages===1
  el('page').textContent=page+' / '+pages
  el('prev').disabled=page===1
  el('next').disabled=page===pages
  if(sync){
    const url=new URL(location.href)
    const pairs=[['q',search.value.trim()],['linked',linked],['chip',chip],['page',page>1?page:''],
      ...facets.map(f=>[f.dataset.key,f.value])]
    for(const [key,value] of pairs) {
      if(value)url.searchParams.set(key,value)
      else url.searchParams.delete(key)
    }
    url.hash=''
    if(url.href!==location.href)history.replaceState(history.state,'',url)
  }
  if(move)el('library').scrollIntoView()
}
function resetPage(){page=1;render()}
restore()
for(const f of facets)f.onchange=resetPage
el('clear').onclick=()=>{
  for(const f of facets)f.value=''
  search.value='';linked='';chip='';resetPage();search.focus()
}
el('prev').onclick=()=>{page--;render(true,true)}
el('next').onclick=()=>{page++;render(true,true)}
search.oninput=e=>{if(!e.isComposing)resetPage()}
search.oncompositionend=resetPage
search.onkeydown=e=>{
  if(e.isComposing)return
  if(e.key==='Enter')el('results').querySelector('a')?.focus()
  if(e.key==='Escape'){search.value='';resetPage()}
}
window.addEventListener('popstate',()=>{restore();render(false)})
window.addEventListener('hashchange',()=>{if(location.hash==='#search')search.focus()})
loadIndex(titles,el('library').dataset.index).then(data=>{
  for(const item of data)if(['chips','boards','pdfs'].includes(item.section))related.set(item.key,item)
  const scope=el('library').dataset.scope
  records=scope?data.filter(item=>item.section===scope):data
  document.querySelector('.facets').hidden=false
  render(false)
  const target=location.hash.slice(1)
  if(target && target!=='search') el(target)?.scrollIntoView()
}).catch(()=>{el('failure').hidden=false})
