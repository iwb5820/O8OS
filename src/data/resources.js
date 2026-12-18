import { boards } from './boards.js'
export { boards }
import { buildDesigns } from './designs.js'
import { buildPdfs } from './pdfs.js'
import { modules } from './modules.js'
import { buildCatalog, sections } from './catalog.js'
import { buildParts, resolveCitations } from './records.js'
import { buildGraph } from './graph.js'

const designFiles=import.meta.glob('../../content/designs/*.json',{eager:true,import:'default'})
const files=import.meta.glob('../../content/resources/**/*.md',{eager:true})
const sources=import.meta.glob('../../content/sources/*.json',{eager:true,import:'default'})
const pdfFiles=import.meta.glob('../../content/pdfs/*.json',{eager:true,import:'default'})
const parts=import.meta.glob('../../content/components/*.json',{eager:true,import:'default'})
const named=files=>Object.fromEntries(Object.entries(files).map(([path,record])=>[path.split('/').pop().slice(0,-5),record]))
const refs=named(sources)
export {sections}
export const sectionTitles={boards:'评估板',designs:'参考设计',circuits:'基础电路',...sections,components:'器件',pdfs:'PDF 文献',sources:'引用文献'}
export const resources=buildCatalog(files,refs,modules)
export const components=buildParts(named(parts))
export const references=resolveCitations([...modules,...resources,...components],refs)
export const pdfs=buildPdfs(named(pdfFiles))
export const {items:designs,groups:designGroups}=buildDesigns(designFiles)
export const entries=[...modules,...resources,...components,...references,...designs,...pdfs,...boards]
export const graph=buildGraph(entries,sectionTitles)
export const groups=Object.entries(sections).map(([id,title])=>({id,title,items:resources.filter(item=>item.section===id)}))
