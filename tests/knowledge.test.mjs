import {buildGraph} from '../src/data/graph.js'
import {buildBlocks,resolveCitations} from '../src/data/records.js'
import {pageLink} from '../src/data/citations.js'
import {searchRecords,splitQuery} from '../src/client/search.js'
import {buildCatalog} from '../src/data/catalog.js'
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

test('a document groups backlinks and keeps print locators separate from PDF file pages',()=>{
  const item=make({...sheet,components:[],citations:[
    {id:'doc',locator:'第 17 页',page:19,purpose:'核对范围'},
    {id:'doc',locator:'表 2'}
  ]})[0]
  const [source]=resolveCitations([item],{doc:{title:'手册',format:'PDF',url:'https://example.org/test.pdf?rev=2'}})
  const graph=buildGraph([item,source],{})
  assert.equal(graph.links(source).length,1)
  assert.deepEqual(graph.links(source)[0].locations.map(l=>l.locator),['第 17 页','表 2'])
  assert.equal(graph.edges[0].purpose,'核对范围')
  assert.equal(pageLink(item.citations[0]),'https://example.org/test.pdf?rev=2#page=19')
  assert.equal(pageLink(item.citations[1]),undefined)
  assert.equal(pageLink({...source,format:'HTML'},{page:19}),undefined)
  assert.equal(pageLink({...source,url:''},{page:19}),undefined)
})

test('an exact title precedes other title matches and citation text',()=>{
  const records=[{title:'示例',search:'示例 rc'},{title:'RC 低通',search:'rc 低通'},{title:'RC',search:'rc'}]
  assert.deepEqual(searchRecords(records,splitQuery('ＲＣ')).map(x=>x.title),['RC','RC 低通','示例'])
  assert.deepEqual(searchRecords(records,splitQuery('rc  低通')),[records[1]])
})
