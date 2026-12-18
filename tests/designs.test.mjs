import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildDesigns } from '../src/data/designs.js'
import { buildGraph } from '../src/data/graph.js'
import { normalize, searchRecords, splitQuery } from '../src/client/search.js'

const item={id:'adapter',title:'USB PD',groups:['ac-dc','battery'],url:'https://example.org/design',parts:['MP2731']}
const group={title:'电源',kind:'application',source:'https://example.org/',domains:['power']}
const build=(...items)=>buildDesigns({file:{
  vendor:'mps',groups:{'ac-dc':group,battery:{...group,title:'电池管理'}},items
}})

test('one design can be found in multiple categories, by vendor or part',()=>{
  const {items,groups}=build(item)
  assert.deepEqual(items[0].groups,groups.map(g=>g.id))
  const graph=buildGraph(items,{designs:'参考设计'})
  assert.equal(graph.counts.power,1)
  const records=graph.results.map(row=>({...row,search:normalize([row.title,row.terms,row.summary].join(' '))}))
  for(const q of ['MPS 电池','电源 MP2731','USB 参考设计','ＭＰ２７３１']){
    assert.equal(searchRecords(records,splitQuery(q))[0].href,item.url)
  }
})

test('design records reject invalid origins, dangling groups and duplicate links or IDs',()=>{
  for(const bad of [{url:'http://example.org/'},{url:item.url+'?utm_source=abc'},{url:''},
    {groups:[]},{groups:['unknown']},{groups:['battery','battery']},{privateNote:'no'}]){
    assert.throws(()=>build({...item,...bad}))
  }
  assert.throws(()=>build(item,{...item,id:'duplicate'}))
  assert.throws(()=>build(item,{...item,url:'https://example.org/another'}))
})
