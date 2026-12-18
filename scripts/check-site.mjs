import { readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'

const dist = path.resolve('dist')
const read = file => readFileSync(path.join(dist,file),'utf8')
const pages = readdirSync(dist,{recursive:true}).filter(f=>f.endsWith('.html'))
const index = JSON.parse(read('resources/index.json'))
const library = read('search/index.html')
const home = read('index.html')
assert.match(home, /<form[^>]+action="\/search\/"[^>]*>[\s\S]*?<input[^>]+name="q"/, '首页搜索应将关键词带入全站搜索')
assert.ok(home.indexOf('id="search"') < home.indexOf('<h1') && !home.includes('id="parameters"'))
assert.ok(library.includes('id="search"'), '缺少检索入口')
const search = JSON.parse(read('knowledge/search.json'))
const graph = JSON.parse(read('knowledge/index.json'))
const llms=read('llms.txt')
const documents=JSON.parse(read('resources/documents.json'))
const pdfById=new Map(index.pdfs.map(pdf=>[pdf.id,pdf]))
assert.equal(documents.length,pdfById.size)
for(const doc of documents){
  assert.equal(pdfById.get(doc.key.slice(5))?.href,doc.href)
  if(doc.relatedUrl)assert.ok(doc.relatedUrl.startsWith('/boards/'))
}
const keys = new Set(search.map(item=>item.key))
const routes = new Set(search.map(item=>item.href))
assert.equal(keys.size,graph.nodes.length)
for(const node of graph.nodes){
  assert.ok(keys.has(node.key),node.key)
  if(node.section==='boards'||node.section==='designs'||node.section==='pdfs'){
    assert.equal(new URL(node.href).protocol,'https:')
    assert.ok(index[node.section].some(item=>item.title===node.title && item.href===node.href))
    assert.ok(llms.includes(node.href))
    continue
  }
  assert.ok(read(node.href.slice(1)+'index.html').includes('<h1'),node.href)
}
for(const edge of graph.edges)assert.ok(keys.has(edge.from)&&keys.has(edge.to),edge.from)
for(const item of [...index.blocks,...index.items])assert.ok(routes.has(item.href),item.href)
for(const slug of ['divider','led','lowpass']){
  const before=JSON.parse(readFileSync('tests/legacy/'+slug+'.json','utf8'))
  const after=JSON.parse(read(slug+'.json'))
  for(const [key,value] of Object.entries(before))assert.deepEqual(after[key],value,slug+' '+key)
}
for(const block of index.blocks){
  const data = JSON.parse(read(block.data.slice(1)))
  assert.equal(data.id,block.id)
  assert.equal(data.status,block.status)
  assert.ok(llms.includes('/'+block.id+'.md'))
}
const sitemap=read('sitemap.xml')
for(const route of ['boards','designs','search','resources','blocks','chips','tools','designs/power'])assert.ok(sitemap.includes('/'+route+'/</loc>'))
assert.equal(new Set(index.designs.map(d=>d.href)).size,index.designs.length)
assert.equal(new Set(index.boards.map(b=>b.href)).size,index.boards.length)
for(const board of index.boards){
  if(board.detail){
    assert.ok(sitemap.includes(board.detail))
    const page=read(board.detail.slice(1)+'index.html')
    assert.ok(page.includes(board.href)&&page.includes(board.title))
    const base='boards/'+board.id
    const record=JSON.parse(read(base+'.json'))
    const md=read(base+'.md')
    assert.equal(record.model,board.title)
    assert.equal(record.source,board.href)
    assert.ok(llms.includes('/'+base+'.md')&&md.includes(board.href))
    assert.deepEqual(record.pdfs.map(p=>p.id),board.pdfs)
    for(const pdf of record.pdfs){
      assert.equal(pdf.url,pdfById.get(pdf.id).href)
      assert.ok(md.includes(pdf.url))
    }
    assert.equal(record.resources.length,board.assets.length)
    for(const item of record.resources){
      assert.equal(item.url,board.href+'#'+item.section)
      assert.ok(md.includes(item.url))
    }
    for(const [,url] of board.partLinks)assert.ok(page.includes(url))
  }
  for(const id of board.pdfs)assert.ok(graph.edges.some(edge=>edge.from==='boards:'+board.id&&edge.to==='pdfs:'+id))
}
const power=read('designs/power/index.html')
const tools=read('tools/index.html')
for(const d of index.designs.filter(d=>d.power)){
  assert.ok(power.includes('id="'+d.id+'"')&&power.includes(d.power.source))
}
for(const item of index.items.filter(i=>['calculators','simulation'].includes(i.section))){
  assert.ok(tools.includes(item.source)&&tools.includes(item.href))
  assert.ok(read(item.href.slice(1)+'index.html').includes(item.source))
}
assert.deepEqual(JSON.parse(read('chips/index.json')),search.filter(item=>item.section==='chips'))
const byKey=new Map(search.map(i=>[i.key,i]))
for(const chip of index.chips){
  const record=byKey.get('chips:'+chip.id)
  const page=read(chip.href.slice(1)+'index.html')
  assert.ok(record.neighbors.length)
  for(const key of record.neighbors){
    const item=byKey.get(key)
    assert.ok(item.neighbors.includes(record.key))
    assert.ok(page.includes(item.detail??item.href))
  }
}
const designs=read('designs/index.html')
for(const item of index.designs){
  assert.ok(designs.includes('href="'+item.href+'"'),item.title)
  assert.ok(!sitemap.includes(item.href))
  for(const id of item.groups)assert.ok(index.designGroups.some(g=>g.id===id),id)
}
assert.ok(read('404.html').includes('noindex'))
for(const node of graph.nodes){
  if(node.href.startsWith('/'))assert.ok(sitemap.includes('<loc>https://o8os.com'+node.href+'</loc>'))
}
assert.ok(!pages.some(file=>read(file).includes('HIDDEN_ONLY_PRIVATE')))
const root = 'https://o8os.com'
let checked = 0
for(const file of pages){
  const base = new URL('/'+file.replaceAll('\\','/'),root)
  for(const [,href] of read(file).matchAll(/<a\b[^>]*?\shref="([^"]+)"/g)){
    const url = new URL(href,base)
    if(url.origin!==root) continue
    const name = decodeURIComponent(url.pathname.slice(1))
    const target = path.resolve(dist,name)
    assert.ok(target.startsWith(dist+path.sep)||target===dist,'路径越界')
    const dest = statSync(target).isDirectory()?path.join(name,'index.html'):name
    assert.ok(statSync(path.join(dist,dest)).isFile(),file+' → '+href)
    if(url.hash && dest.endsWith('.html')){
      assert.ok(read(dest).includes('id="'+decodeURIComponent(url.hash.slice(1))+'"'),file+' → '+href)
    }
    checked++
  }
}
console.log('OK · '+pages.length+' 页 · '+checked+' 个内部链接 · '+index.blocks.length+' 个模块')
