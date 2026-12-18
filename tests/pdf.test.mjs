import {test} from 'node:test'
import assert from 'node:assert/strict'
import {buildPdfs} from '../src/data/pdfs.js'
import {buildCatalog} from '../src/data/catalog.js'
import {buildGraph} from '../src/data/graph.js'
import {markdown} from '../src/data/exports.js'

const pdf={title:'Title only',url:'https://example.org/manual.pdf?version=2'}
test('public PDF links are title-only, unique, and have no analytics parameters',()=>{
  assert.equal(buildPdfs({example:pdf})[0].href,pdf.url)
  for(const url of ['',undefined,'file:///private','https://x:y@example.org',pdf.url+'&_gl=test',pdf.url+'&utm_source=x']){
    assert.throws(()=>buildPdfs({sample:{...pdf,url}}))
  }
  assert.throws(()=>buildPdfs({sample:{...pdf,body:'extra'}}))
  assert.throws(()=>buildPdfs({a:pdf,b:pdf}))
})
test('project exports retain public file links and direct PDF URLs',()=>{
  const meta={draft:false,title:'Board',summary:'Description',section:'projects',pdfs:['example'],
    files:[{kind:'pcb',title:'PCB',url:'https://example.org/board'}]}
  const build=m=>buildCatalog({'test/board.md':{frontmatter:m}},{},[])
  const [board]=build(meta)
  const graph=buildGraph([board,...buildPdfs({example:pdf})],{})
  const output=markdown(board,graph.links(board))
  assert.ok(output.includes(pdf.url) && output.includes(meta.files[0].url))
  assert.ok(!output.includes('o8os.comhttps'))
  assert.throws(()=>buildGraph(build(meta),{}))
  assert.throws(()=>build({...meta,files:[{...meta.files[0],url:'file:///private'}]}))
})
