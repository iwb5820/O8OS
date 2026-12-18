// Both entry points use the same public summaries and multi-word matching.
export const normalize = text => text.normalize('NFKC').toLowerCase().replace(/\s+/g,' ')
export const splitQuery = query => normalize(query.trim()).split(' ').filter(Boolean)
// Keep ties in catalogue order. An exact part or publication title should
// precede pages that mention it only in a tag, summary or citation.
export function searchRecords(records,terms){
  if(!terms.length) return records
  const query=terms.join(' ')
  const groups=[[],[],[]]
  for(const item of records){
    if(!terms.every(term=>item.search.includes(term))) continue
    const title=normalize(item.title)
    const rank=title===query ? 0 : terms.every(term=>title.includes(term)) ? 1 : 2
    groups[rank].push(item)
  }
  return groups.flat()
}

export async function loadIndex(titles,url='/knowledge/search.json') {
  const response=await fetch(url)
  if(!response.ok) throw Error('Index unavailable')
  const data=await response.json()
  return data.map(item=>({
    ...item,search:normalize([item.title,item.summary,item.terms,titles[item.section]].join(' '))
  }))
}
