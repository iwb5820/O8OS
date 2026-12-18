import { pdfLink } from './pdf-link.js'
import { loadIndex, searchRecords, splitQuery } from './search.js'

const form=document.querySelector('.quick-search')
const input=form.elements.q
const panel=document.getElementById('suggestions')
const list=panel.querySelector('.matches')
const info=panel.querySelector('.match-info')
const titles=JSON.parse(form.dataset.titles)
let records, loading

function show(message,items=[]){
  info.textContent=message
  list.replaceChildren(...items.map(item=>{
    if(item.section==='pdfs')return pdfLink(item)
    const link=document.createElement('a')
    link.href=item.detail??item.href
    if(!item.detail&&(item.section==='designs'||item.section==='boards')){link.target='_blank';link.rel='noreferrer'}
    for(const [tag,text] of [['small',titles[item.section]],['b',item.title],['span',item.summary]]){
      const child=document.createElement(tag)
      child.textContent=text
      link.append(child)
    }
    return link
  }))
  panel.hidden=false
}
function update(){
  const terms=splitQuery(input.value)
  if(!terms.length || document.activeElement!==input){
    panel.hidden=true
    return
  }
  if(records){
    const hits=searchRecords(records,terms)
    show(hits.length ? '找到 '+hits.length+' 项' : '没有匹配项，试试更短的关键词。', hits.slice(0,5))
    return
  }
  show('正在检索…')
  if(loading) return
  loading=loadIndex(titles).then(data=>{
    records=data
    if(!panel.hidden) update()
  }).catch(()=>{
    loading=null
    if(!panel.hidden) show('暂时无法预览，请进入全站搜索重试。')
  })
}
input.addEventListener('input',event=>{if(!event.isComposing)update()})
input.addEventListener('compositionend',update)
input.addEventListener('focus',update)
input.addEventListener('click',update)
form.addEventListener('focusout',event=>{
  if(!form.contains(event.relatedTarget)) panel.hidden=true
})
form.addEventListener('keydown',event=>{
  if(event.isComposing || panel.hidden) return
  if(event.key==='Escape'){
    event.preventDefault()
    input.focus()
    panel.hidden=true
  }
  if(!['ArrowDown','ArrowUp'].includes(event.key)) return
  const options=[input,...list.children,panel.querySelector('button')]
  const index=options.indexOf(event.target)
  if(index<0) return
  event.preventDefault()
  options[(index+(event.key==='ArrowDown'?1:-1)+options.length)%options.length].focus()
})
