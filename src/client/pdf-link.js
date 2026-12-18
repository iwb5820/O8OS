// Keep client-side search links equivalent to the server-rendered PdfLink.
export function pdfLink(item){
  const a=document.createElement('a')
  a.className='pdf-link'
  a.href=item.href
  a.target='_blank'
  a.rel='noreferrer'
  const mark=document.createElement('small')
  mark.className='pdf-mark'
  mark.textContent='PDF'
  const title=document.createElement('b')
  title.textContent=item.title
  const arrow=document.createElement('i')
  arrow.textContent='↗'
  arrow.setAttribute('aria-hidden','true')
  a.append(mark,title,arrow)
  return a
}
