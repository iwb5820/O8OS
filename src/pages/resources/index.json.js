import { resources, sections } from '../../resources.js'
import { modules } from '../../modules.js'
import { indexEntry } from '../../catalog.js'
import { labels } from '../../terms.js'

export function GET() {
  const blocks = modules.map(m=>({
    id:m.id,name:m.name,status:m.status,code:m.code,version:m.version,href:m.href,
    data:'/'+m.id+'.json',markdown:'/'+m.id+'.md', ...labels(m),
  }))
  return Response.json({version:1,blocks,sections,items:resources.map(indexEntry),knowledge:'/knowledge/index.json'})
}
