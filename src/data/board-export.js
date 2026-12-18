// Only public metadata is exported. Column links point to an official page,
// not a direct download of a file that might require a manufacturer login.
export function boardRecord(board,documents){
  return {
    id:board.id, model:board.title, vendor:'Infineon',
    page:new URL(board.detail,'https://o8os.com').href, source:board.href,
    parts:board.partLinks.map(([name,url])=>({name,url})),
    pdfs:board.pdfs.map(id=>{
      const pdf=documents.get(id)
      if(!pdf)throw Error(board.title+' 缺少文献 '+id)
      return {id,title:pdf.title,url:pdf.href}
    }),
    resources:board.assets.map(asset=>({
      type:asset.type,title:asset.title,section:asset.section,
      url:board.href+'#'+asset.section,restricted:!!asset.restricted,
    })),
  }
}

const escapeTitle=value=>value.replace(/[\r\n]+/g,' ').replace(/[\\[\]<>]/g,'\\$&')
const link=(name,url)=>'['+escapeTitle(name)+'](<'+url+'>)'
export function boardMarkdown(record){
  const out=['# '+record.model+' · Infineon 评估板','',
    link('原厂板卡页',record.source)+' · '+link('O8OS 资料清单',record.page),'',
    '本清单只包含资料标题和出处。器件清单可能不完整，电气参数与适用版本请核对原文。']
  function section(title,rows){
    if(rows.length)out.push('','## '+title,'',...rows.map(r=>'- '+r))
  }
  section('原厂列出的器件',record.parts.map(p=>link(p.name,p.url)))
  section('配套 PDF',record.pdfs.map(p=>link(p.title,p.url)))
  section('原厂栏目',record.resources.map(r=>r.type+' · '+link(r.title,r.url)+(r.restricted?'（受限访问）':'')))
  out.push('','## 复核要求','',
    '请先说明能读取哪些原文。技术结论请注明文件名、版本和页码。无法读取的文件和待验证项请单独列出。')
  return out.join('\n')+'\n'
}
