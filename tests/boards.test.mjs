import {test} from 'node:test'
import assert from 'node:assert/strict'
import {boardRecord,boardMarkdown} from '../src/data/board-export.js'
import {boards,partLookup} from '../src/data/boards.js'
import {buildGraph} from '../src/data/graph.js'
import {normalize,splitQuery,searchRecords} from '../src/client/search.js'

test('a board export separates manufacturer sections from direct PDF links',()=>{
  const board={id:'ifx-test',title:'Test-1',href:'https://example.org/Test-1',
    detail:'/boards/ifx-test/',partLinks:[['Chip','https://example.org/part/Chip']],
    pdfs:['ref'],assets:[{title:'Altium [project]',section:'design-resources',type:'PCB',restricted:true}]}
  const docs=new Map([['ref',{title:'Manual',href:'https://example.org/file.pdf'}]])
  const data=boardRecord(board,docs)
  const text=boardMarkdown(data)
  assert.equal(data.resources[0].url,board.href+'#design-resources')
  assert.equal(data.parts[0].name,'Chip')
  assert.ok(text.includes('受限访问')&&text.includes(data.pdfs[0].url))
  assert.throws(()=>boardRecord(board,new Map()),/缺少文献/)
})

test('exact board query finds its manuals even without a model in the document title',()=>{
  const entries=[
    {section:'pdfs',id:'manual',title:'Guide',href:'https://example.org/guide.pdf'},
    {section:'boards',id:'board',title:'EVAL-B01',pdfs:['manual'],href:'https://example.org/b01',detail:'/boards/board/'}
  ]
  const graph=buildGraph(entries,{boards:'评估板',pdfs:'PDF 文献'})
  const records=graph.results.map(r=>({...r,search:normalize(r.title+' '+r.terms)}))
  const hits=searchRecords(records,splitQuery('eval-b01'))
  assert.deepEqual(hits.map(r=>r.title),['EVAL-B01','Guide'])
  assert.equal(hits[0].detail,'/boards/board/')
  assert.deepEqual(hits[1].neighbors,['boards:board'])
})

test('reverse chip lookup and board detail paths agree with the public catalogue',()=>{
  const detailPaths=new Set()
  for(const b of boards){
    assert.equal(Boolean(b.detail),Boolean(b.pdfs.length||b.parts.length||b.assets.length))
    if(b.detail){
      assert.ok(!detailPaths.has(b.detail))
      detailPaths.add(b.detail)
    }
    for(const name of b.parts)assert.ok(partLookup.get(name).includes(b.title))
    assert.equal(b.categories.includes('PCB 设计文件'),b.assets.some(a=>a.type==='PCB 设计文件'))
  }
})
