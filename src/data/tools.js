import {external,read} from './catalog.js'

export const isTool=section=>['calculators','simulation'].includes(section)

// Add a reviewed tool id and its approved, dedicated frame URL here only
// after the provider has explicitly allowed framing. Default is link only.
const approvedFrames=new Map()

export function embedFor(item,registry=approvedFrames){
  if(!isTool(item.section)||!registry.has(item.id))return
  const url=read(external.refine(Boolean),registry.get(item.id),item.id)
  if(new URL(url).origin!==new URL(item.source).origin)throw Error(item.id+' 嵌入地址必须与原站同源')
  return url
}
