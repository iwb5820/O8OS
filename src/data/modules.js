import { buildBlocks } from './records.js'

const files = import.meta.glob('../../content/blocks/**/index.md', { eager:true })
const art = import.meta.glob('../../content/blocks/**/schematic.svg', {query:'?raw',import:'default',eager:true})
export const modules = buildBlocks(files,art)
