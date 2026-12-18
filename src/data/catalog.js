// Only editorial metadata crosses the boundary into public pages.
import { z } from 'astro/zod'

export const sections = {
  guides: '参考资料',
  projects: '工程资源',
  simulation: '电路仿真',
  calculators: '计算工具',
}

import { dimensions, text, slug as id, list, labels, citation } from './terms.js'
export const external = z.union([z.literal(''), text.refine(value => {
  if (!/^https:\/\//i.test(value) || !URL.canParse(value)) return false
  const url = new URL(value)
  return url.protocol === 'https:' && !url.username && !url.password
}, '请提供不含登录信息的 HTTPS 原站地址')]).default('')

export const fileTypes={
  schematic:'原理图', pcb:'PCB', bom:'BOM', firmware:'固件', project:'工程', report:'测试记录',
}
const attachment=z.object({
  kind:z.enum(Object.keys(fileTypes)), title:text, url:external.refine(Boolean,'请填写工程文件链接'),
}).strict()

const entry = z.object({
  draft: z.literal(false),
  section: z.enum(Object.keys(sections)),
  title: text,
  summary: text,
  source: external,
  files: z.array(attachment).default([]),
  blocks: list(id),
  ...dimensions,
  related: list(id),
  citations: z.array(citation).default([]),
}).strict().refine(r => r.source || !['simulation','calculators'].includes(r.section),
  '仿真和计算工具需填写原站 source')

export const reference = z.object({
  title: text,
  format: text,
  publisher: text.optional(),
  edition: text.optional(),
  url: external,
}).strict()

export function read(schema, value, path) {
  const result = schema.safeParse(value)
  if (result.success) return result.data
  const issues = result.error.issues.map(i => i.path.join('.') + ' ' + i.message)
  throw new Error(path + '：' + issues.join(' / '))
}

export function buildCatalog(files, sources, modules) {
  const blocks = new Map(modules.map(m => [m.id, m.name]))
  const published = new Map()
  const bySource = new Map()
  for (const [path, page] of Object.entries(files).sort(([a],[b]) => a.localeCompare(b))) {
    const meta = page.frontmatter
    if (path.endsWith('/template.md') || meta?.draft === true || meta?.draft === undefined) continue
    const key = read(id, path.split('/').pop().slice(0, -3), path)
    if (key==='index') throw new Error('资源短名 index 已保留')
    if (published.has(key)) throw new Error(path + '：条目短名重复 ' + key)
    const { draft, ...data } = read(entry, meta, path)
    for (const block of data.blocks) {
      if (!blocks.has(block)) throw new Error(path + '：未知电路 ' + block)
    }
    const citations = data.citations.map(({id, ...location}) => {
      const record = sources[id]
      if (!Object.hasOwn(sources,id)) throw new Error(path + '：找不到来源 ' + id)
      if (!bySource.has(id)) bySource.set(id, read(reference, record, 'content/sources/'+id+'.json'))
      return {id, ...location, ...bySource.get(id)}
    })
    published.set(key, {
      ...data, id:key, href:'/resources/'+key+'/', citations,
      Content:page.Content, body:page.rawContent?.().trim() ?? "",
      keywords:[sections[data.section], key, ...data.tags, ...data.blocks,
        ...data.blocks.map(b=>blocks.get(b)), ...citations.flatMap(c=>
          [c.id,c.title,c.format,c.publisher,c.edition,c.locator,c.purpose])].join(' '),
    })
  }
  // Cross-links resolve in a second pass so file order has no meaning.
  for (const item of published.values()) {
    for (const other of item.related) {
      const target = published.get(other)
      if (other === item.id || !target) throw new Error(item.id + '：请检查关联条目 ' + other + ' 是否已发布')
      if (!target.related.includes(item.id)) target.related.push(item.id)
    }
  }
  return [...published.values()]
}

// Explicit public fields keep compiled components and private working data out of the index.
export function indexEntry(item) {
  const {id,href,section,title,summary,source,blocks,citations,related}=item
  return {id,href,section,title,summary,source,blocks,files:item.files,pdfs:item.pdfs,...labels(item),citations,related}
}
