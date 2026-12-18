import { chips, boards, resources, sections, pdfs, designs, designGroups } from '../../data/resources.js'
import { modules } from '../../data/modules.js'
import { indexEntry } from '../../data/catalog.js'
import { labels } from '../../data/terms.js'

export function GET() {
  const blocks = modules.map(m=>({
    id:m.id,name:m.name,status:m.status,code:m.code,version:m.version,href:m.href,
    data:'/'+m.id+'.json',markdown:'/'+m.id+'.md', ...labels(m),
  }))
  return Response.json({version:1,blocks,sections,designGroups,
    chips,
    boards:boards.map(({id,title,href,pdfs,detail,partLinks,assets})=>({id,title,href,pdfs,detail,partLinks,assets})),
    designs:designs.map(({id,title,href,groups,parts,devices,power})=>({id,title,href,groups,parts,devices,power})),
    pdfs:pdfs.map(({id,title,href,vendors,tags})=>({id,title,href,vendors,tags})),items:resources.map(indexEntry),knowledge:'/knowledge/index.json'})
}
