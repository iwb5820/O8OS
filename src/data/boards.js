import models from '../../content/boards/infineon.json' with { type:'json' }

// Keep the public model as supplied by the manufacturer, including case.
export const boards=models.map(title=>{
  if(!/^[a-z0-9._+-]+$/i.test(title))throw Error('请检查评估板型号 '+title)
  const id='infineon-'+title.toLowerCase().replace(/[^a-z0-9]+/g,'-')
  return {id,title,section:'boards',vendors:['infineon'],
    href:'https://www.infineon.cn/evaluation-board/'+title,
    summary:'Infineon · 英飞凌',pdfs:title==='EVAL-ISO1H811G'?['infineon-iso1h811g']:[]}
})
