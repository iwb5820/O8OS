import test from 'node:test'
import assert from 'node:assert/strict'
import {boards} from '../src/data/boards.js'
import {buildDesigns} from '../src/data/designs.js'
import {buildGraph} from '../src/data/graph.js'
import {buildChips} from '../src/data/chips.js'
import {embedFor} from '../src/data/tools.js'
import {matchesPower,describeRequest,describePower} from '../src/client/power.js'
import mps from '../content/designs/mps.json' with {type:'json'}

const designs=buildDesigns({mps}).items
const select=query=>designs.filter(d=>d.power&&matchesPower(d.power,query))

test('match DC ranges inclusively without using other output rails or AC input assumptions',()=>{
  const request={kind:'DC',vin:'48',vout:'12',amps:'15'}
  assert.deepEqual(select(request).map(i=>i.power.watts).sort(),[180,240])
  assert.equal(select({...request,vin:60,amps:20}).length,1)
  assert.equal(select({...request,vin:60.1}).length,0)
  assert.equal(select({...request,watts:241}).length,0)
  assert.equal(select({...request,isolation:'no'}).length,0)
  assert.equal(select({vin:24,vout:5,amps:3})[0].devices[0],'MPQ3426')
  assert.equal(select({kind:'AC',vin:220}).length,0)
})

test('discrete outputs and adjustable ranges are distinct and traceable',()=>{
  const ac={kind:'AC',isolation:'yes'}
  const [adapter]=select({...ac,vout:9})
  assert.equal(adapter.power.source,mps.groups['ac-dc'].source)
  assert.equal(select({...ac,vout:10}).length,0)
  assert.equal(select({...ac,vout:9,amps:1}).length,0)
  assert.equal(select({...ac,vout:58.8,amps:10}).length,1)
  assert.equal(select({...ac,vout:58.9}).length,0)
  assert.equal(matchesPower({outputs:[12],watts:100,amps:10},{vout:12,amps:10}),false)
})

test('reject untraceable parameters, invalid intervals and ambiguous current combinations',()=>{
  const row=mps.items[0]
  const check=patch=>buildDesigns({mps:{...mps,items:[{...row,...patch}]}})
  assert.throws(()=>check({devices:['UNKNOWN']}))
  assert.throws(()=>check({power:{...row.power,group:'other'}}))
  assert.throws(()=>check({power:{...row.power,amps:3}}))
  assert.throws(()=>check({power:{...row.power,kind:'DC',universal:undefined,input:[48,12]}}))
})

test('chips use vendor plus full model, never a board code, with reciprocal references',()=>{
  const chips=buildChips(boards,designs)
  assert.equal(chips.find(c=>c.title==='CY7C65215-32LTXI').boardIds.length,14)
  assert.ok(!chips.some(c=>/^EVQ|^MPSB005/.test(c.title)))
  const model=chips.find(c=>c.title==='MPQ2908A')
  const examples=designs.filter(d=>model.designIds.includes(d.id))
  const graph=buildGraph([...examples,model],{})
  assert.equal(graph.links(model).length,2)
  assert.equal(graph.links(examples[0])[0].key,model.key)
  const other={...examples[0],vendors:['infineon']}
  assert.equal(buildChips([], [examples[0],other]).length,2)
  assert.throws(()=>buildChips([],[{...other,devices:['X-1','X 1']}]))
})

test('AI text preserves power units, isolation and unknown fields',()=>{
  assert.equal(describeRequest({kind:'DC',vin:'48',amps:'15'}),'DC · 输入 48 V · 电流至少 15 A')
  assert.match(describePower(select({kind:'AC',vout:9})[0].power),/隔离.*电流上限 —.*140 W/)
})

test('tool frames are disabled by default and require an approved same-origin HTTPS destination',()=>{
  const item={section:'calculators',id:'demo',source:'https://example.org/tool'}
  const registry=url=>new Map([['demo',url]])
  const frame='https://example.org/frame'
  assert.equal(embedFor(item),undefined)
  assert.equal(embedFor(item,registry(frame)),frame)
  assert.equal(embedFor({...item,section:'guides'},registry(frame)),undefined)
  assert.throws(()=>embedFor(item,registry('https://other.example/frame')))
  assert.throws(()=>embedFor(item,registry('http://example.org/frame')))
})
