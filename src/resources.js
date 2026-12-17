import { modules } from './modules.js'
import { buildCatalog, sections } from './catalog.js'

const files = import.meta.glob('../content/resources/**/*.md', {eager:true})
const sources = import.meta.glob('../content/sources/*.json', {eager:true,import:'default'})
const references = Object.fromEntries(Object.entries(sources).map(([path, record]) =>
  [path.split('/').pop().slice(0,-5), record]))

export { sections }
export const resources = buildCatalog(files, references, modules)
export const groups = Object.entries(sections).map(([id,title]) => ({
  id,title,items:resources.filter(item => item.section === id)
}))
