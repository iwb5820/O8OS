import { pdfLink } from './pdf-link.js'
import { normalize, searchRecords, splitQuery } from './search.js'

const el = id=>document.getElementById(id)
const root=document.querySelector('.directory')
const input=el('search')
const menu=root.querySelector('select')
const filters=[...root.querySelectorAll('[data-group]')]
const size=Number(root.dataset.size)
let records=[...root.querySelectorAll('li')].map(node=>({
  node, title:node.querySelector('b').textContent,
  groups:node.dataset.groups?.split(' '),
  search:normalize(node.querySelector('a').textContent+' '+node.dataset.terms),
}))
// Keep the initial HTML small and only create nodes for the visible page.
function row(record){
  if(record.node)return record.node
  const li=document.createElement('li')
  li.append(pdfLink(record))
  if(record.relatedUrl){
    const a=document.createElement('a')
    a.className='related'
    a.href=record.relatedUrl
    a.textContent='关联评估板 · '+record.relatedLabel+' →'
    li.append(a)
  }
  return li
}
let page=1

function render(sync=true){
  const group=menu?.value
  const terms=splitQuery(input.value)
  const filtered=group?records.filter(r=>r.groups.includes(group)):records
  const hits=searchRecords(filtered,terms)
  const pages=Math.max(1,Math.ceil(hits.length/size))
  page=Math.max(1,Math.min(page,pages))
  root.querySelector('ul').replaceChildren(...hits.slice((page-1)*size,page*size).map(row))
  for(const button of filters){
    const selected=group===button.dataset.group
    button.setAttribute('aria-pressed',String(selected))
    if(selected&&el('source')){
      el('source').hidden=!group
      if(group)el('source').href=button.dataset.source
    }
  }
  el('total').textContent=hits.length+(el('pdfs')?' 份':' 项')
  el('reset').hidden=!(group||terms.length)
  el('empty').hidden=!!hits.length
  el('empty').querySelector('a').href='/search/?'+new URLSearchParams({q:input.value.trim()})
  root.querySelector('.pages').hidden=pages===1
  el('page').textContent=page+' / '+pages
  el('prev').disabled=page<=1
  el('next').disabled=page>=pages
  if(!sync)return
  const url=new URL(location.href)
  for(const [key,value] of Object.entries({q:input.value.trim(),group,page:page>1?page:null})){
    if(value)url.searchParams.set(key,value)
    else url.searchParams.delete(key)
  }
  url.hash=''
  if(url.href!==location.href)history.replaceState(history.state,'',url)
}
function restore(){
  const params=new URLSearchParams(location.search)
  input.value=params.get('q')||''
  if(menu){
    const id=params.get('group')
    menu.value=filters.some(f=>f.dataset.group===id)?id:''
  }
  page=parseInt(params.get('page'),10)||1
  render(false)
}
function update(){page=1;render()}
function turn(by){page+=by;render();root.querySelector('section').scrollIntoView()}
function start(){
  input.form.onsubmit=e=>{e.preventDefault();root.querySelector('li a')?.focus()}
  input.oninput=e=>{if(!e.isComposing)update()}
  input.oncompositionend=update
  if(menu){
    root.querySelector('aside').hidden=false
    menu.onchange=update
    for(const button of filters)button.onclick=()=>{
      menu.value=button.dataset.group
      update()
      if(root.getBoundingClientRect().top<0)root.scrollIntoView()
    }
  }
  el('reset').onclick=()=>{
    input.value=''
    if(menu)menu.value=''
    update()
    input.focus()
  }
  el('prev').onclick=()=>turn(-1)
  el('next').onclick=()=>turn(1)
  window.addEventListener('popstate',restore)
  restore()
}
if(root.dataset.documents){
  const initial=new URLSearchParams(location.search).get('q')||''
  input.value=initial
  fetch(root.dataset.documents).then(response=>{
    if(!response.ok)throw Error('文献目录不可用')
    return response.json()
  }).then(data=>{
    records=data.map(item=>({...item,search:normalize(item.title+' '+item.terms)}))
    const query=input.value
    start()
    if(query!==initial){
      input.value=query
      update()
    }
  }).catch(()=>{el('load-error').hidden=false})
}else start()
