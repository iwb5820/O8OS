import { resources, sections } from '../../resources.js'
import { modules } from '../../modules.js'
import { indexEntry } from '../../catalog.js'

export function GET() {
  const blocks = modules.map(({id,name,status}) => ({
    id, name, status, href:'/blocks/'+id+'/', data:'/'+id+'.json',
  }))
  return Response.json({ version: 1, blocks, sections, items: resources.map(indexEntry) })
}
