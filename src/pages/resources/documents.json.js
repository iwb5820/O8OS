import { documents } from '../../data/documents.js'

export function GET(){
  return Response.json(documents)
}
