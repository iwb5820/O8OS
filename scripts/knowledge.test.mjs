import {buildGraph} from '../src/graph.js'
import {buildBlocks} from '../src/records.js'
import {buildCatalog} from '../src/catalog.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
const sheet={draft:false,code:'O8OS-BLK-9000',name:'测试',version:'0.1.0',domains:['analog'],intro:'仅用于测试',wiring:'接线',limit:'限制',components:['part']}
const make=fields=>buildBlocks({'samples/a/index.md':{frontmatter:fields,rawContent:()=>''}}, {})
test('file driven, optional calculator, controlled domains and explicit publication',()=>{
  assert.equal(make({...sheet,draft:true}).length,0)
  assert.equal(make(sheet)[0].calculator,undefined)
  assert.throws(()=>make({...sheet,domains:['typo']}))
  assert.throws(()=>buildGraph(make(sheet),{}),/part/)
})
test('1,000 project records can share one source, part and circuit',()=>{
  const modules=make(sheet)
  const files=Object.fromEntries(Array.from({length:1000},(_,i)=>['test/r-'+i+'.md',{frontmatter:{
    draft:false,title:'test '+i,summary:'summary',section:'projects',blocks:['a'],domains:['analog'],
    components:['part'],citations:[{id:'doc',locator:'p.'+i}]
  }}]))
  const resources=buildCatalog(files,{doc:{title:'sample',format:'PDF'}},modules)
  const graph=buildGraph([...modules,...resources,{section:'components',id:'part',title:'part'},{section:'sources',id:'doc',title:'source'}],{})
  assert.equal(graph.nodes.length,1003)
  assert.equal(graph.edges.length,3001)
  assert.equal(graph.links(modules[0]).length,1001)
  assert.equal(graph.counts.analog,1001)
})
