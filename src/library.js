const el = id => document.getElementById(id)
const search = el('search')
const size = Number(el('library').dataset.size)
const titles = JSON.parse(el('library').dataset.titles)
const facets = [...document.querySelectorAll('[data-key]')]
const normalize = v => v.normalize('NFKC').toLowerCase().replace(/\s+/g,' ')
let page=1, linked='', records
function restore(){
  const params = new URLSearchParams(location.search)
  linked = params.get('linked') || ''
  page = Math.max(1,parseInt(params.get('page'),10)||1)
  search.value=params.get('q')||''
  for(const f of facets) f.value=params.get(f.dataset.key)||''
  if(location.hash==='#search') search.focus()
}
function row(item){
  const anchor=document.createElement('a')
  anchor.className='row'
  anchor.href=item.href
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
  const terms=normalize(search.value.trim()).split(' ').filter(Boolean)
  const filters=facets.filter(f=>f.value)
  for(const f of facets) f.classList.toggle('active',!!f.value)
  const hits=records.filter(item=>
    (!linked||item.neighbors.includes(linked)) &&
    filters.every(f=>f.dataset.key==='section'? item.section===f.value : item[f.dataset.key]?.includes(f.value)) &&
    terms.every(t=>item.search.includes(t)))
  const pages=Math.max(1,Math.ceil(hits.length/size))
  page=Math.min(pages,Math.max(1,page))
  el('results').replaceChildren(...hits.slice((page-1)*size,page*size).map(row))
  el('relation').hidden=!linked
  if(linked)el('relation').textContent='关联到 '+(records.find(i=>i.key===linked)?.title||linked)
  el('clear').hidden=!(linked||terms.length||filters.length)
  el('count').textContent=hits.length+' 项'
  el('empty').hidden=hits.length>0
  document.querySelector('.pager').hidden=pages===1
  el('page').textContent=page+' / '+pages
  el('prev').disabled=page===1
  el('next').disabled=page===pages
  if(sync){
    const url=new URL(location.href)
    const pairs=[['q',search.value.trim()],['linked',linked],['page',page>1?page:''],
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
  search.value='';linked='';resetPage();search.focus()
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
fetch('/knowledge/search.json').then(response=>{
  if(!response.ok)throw Error('Index unavailable')
  return response.json()
}).then(data=>{
  records=data.map(item=>({...item,search:normalize([item.title,item.summary,item.terms,titles[item.section]].join(' '))}))
  document.querySelector('.facets').hidden=false
  render(false)
  const target=location.hash.slice(1)
  if(target && target!=='search') el(target)?.scrollIntoView()
}).catch(()=>{el('failure').hidden=false})
