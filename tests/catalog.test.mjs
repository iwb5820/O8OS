import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempDisposableSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { buildCatalog, indexEntry } from '../src/data/catalog.js'
import { inventory } from '../scripts/library.mjs'

const blocks = [{id:'divider',name:'电阻分压'}]
const page = (extra={}) => ({
  frontmatter:{draft:false,section:'guides',title:'测试',summary:'仅作检查',...extra},
  Content:'internal render function'
})
const sources = { manual:{title:'样例手册',format:'PDF',edition:'Rev. B'} }
const linked = page({citations:[{id:'manual',locator:'p. 8'}],blocks:['divider'],tags:['参数']})

test('only explicit publication is included; unpublished data is absent from JSON', () => {
  const resources = buildCatalog({
    'a/template.md':page(), 'b/private.md':page({title:'private',draft:true}),
    'c/implicit.md':{frontmatter:{}}, 'd/one.md':linked,
  }, {...sources,unreferenced:{title:'private'}},blocks)
  assert.equal(resources.length,1)
  const [r] = resources
  assert.equal(r.href,'/resources/one/')
  for (const term of ['电阻分压','样例手册','参数','Rev. B','p. 8']) assert.ok(r.keywords.includes(term))
  const json = JSON.stringify(resources.map(indexEntry))
  assert.doesNotMatch(json,/private|internal|keywords|Content/)
  assert.equal(JSON.parse(json)[0].citations[0].format,'PDF')
})

test('links work both ways and remain stable across directories', () => {
  const result = buildCatalog({
    'one/item.md':page({related:['tool']}),
    'tools/tool.md':page({section:'simulation',source:'https://example.org/'}),
  },{},blocks)
  assert.deepEqual(result.find(x=>x.id==='tool').related,['item'])
})

test('malformed entries fail before publication', () => {
  for (const data of [
    {draft:'false'}, {section:'simulation'}, {section:'calculators',source:'file:///test'},
    {source:'https://me:pass@example.org/'},{tags:['x','x']},{section:'unknown'},
    {blocks:['missing']},{related:['hidden']},{related:['a']},
    {citations:[{id:'missing',locator:'p. 1'}]}, {citations:[{id:'manual'}]},
  ]) assert.throws(()=>buildCatalog({'a.md':page(data),'hidden.md':page({draft:true})},sources,blocks))
  assert.throws(()=>buildCatalog({'one/a.md':page(),'two/a.md':page()},{},blocks),/重复/)
  assert.throws(()=>buildCatalog({'x.md':linked},{manual:{...sources.manual,path:'private'}},blocks))
})

test('inventory handles nested Unicode paths and duplicate contents without changing originals', async () => {
  const tmp = mkdtempDisposableSync(join(tmpdir(),'o8os-scan-'))
  try {
    const dir = join(tmp.path,'inbox')
    mkdirSync(join(dir,'第二批'),{recursive:true})
    writeFileSync(join(dir,'A.PDF'),'alpha')
    writeFileSync(join(dir,'第二批','B.txt'),'alpha')
    writeFileSync(join(dir,'第二批','A.PDF'),'beta')
    const result = await inventory(tmp.path)
    assert.deepEqual([result.files,result.unique,result.duplicates],[3,2,1])
    assert.ok(result.items.every(i=>i.sha256.length===64))
    assert.equal(readFileSync(join(dir,'第二批','B.txt'),'utf8'),'alpha')
    assert.deepEqual(await inventory(tmp.path),result)
  } finally { tmp.remove() }
})
