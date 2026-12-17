// Local, opt-in inventory. This script is deliberately separate from the site build.
import { createHash } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { mkdir, readdir, rename, writeFile } from 'node:fs/promises'
import { join, extname } from 'node:path'
import { pathToFileURL } from 'node:url'

export async function inventory(root) {
  const inbox = join(root, 'inbox')
  await mkdir(inbox, {recursive:true})
  const items = new Map()
  let files = 0, skipped = 0
  async function visit(relative) {
    const entries = await readdir(join(inbox,relative), {withFileTypes:true})
    for (const e of entries.sort((a,b)=>a.name.localeCompare(b.name))) {
      const name = relative ? relative+'/'+e.name : e.name
      if (e.isSymbolicLink()) { skipped++; continue }
      if (e.isDirectory()) { await visit(name); continue }
      if (!e.isFile() || ['Thumbs.db','.DS_Store','desktop.ini'].includes(e.name)) continue
      const hash = createHash('sha256')
      let bytes = 0
      for await (const chunk of createReadStream(join(inbox,name))) {
        hash.update(chunk)
        bytes += chunk.length
      }
      const sha256 = hash.digest('hex')
      if (!items.has(sha256)) items.set(sha256,{sha256,bytes,files:[]})
      items.get(sha256).files.push({name, extension:extname(name).slice(1).toLowerCase()})
      files++
    }
  }
  await visit('')
  return { files, unique:items.size, duplicates:files-items.size, skipped, items:[...items.values()] }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = await inventory('local')
  const tmp = 'local/inventory.'+process.pid+'.tmp'
  await writeFile(tmp, JSON.stringify(result,null,2)+'\n',{flag:'wx'})
  await rename(tmp,'local/inventory.json')
  console.log('本地清单 local/inventory.json · 文件 '+result.files+' · 不同内容 '+result.unique+
    ' · 相同副本 '+result.duplicates+' · 跳过链接 '+result.skipped+'。没有改动或上传原件。')
}
