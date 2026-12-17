// Only an explicit, one-based PDF file page can determine a deep link.
// Keep the original address separately for readers that ignore fragments.
export function pageLink(source,location=source){
  if(!source.url || source.format.toUpperCase()!=='PDF' || !location.page) return
  const url=new URL(source.url)
  url.hash='page='+location.page
  return url.href
}
