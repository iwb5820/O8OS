import { entries } from '../data/resources.js'

export function GET(){
  const urls=['/','/chips/','/tools/','/designs/power/','/boards/','/designs/','/search/','/blocks/','/resources/','/knowledge/','/agents/',
    ...entries.filter(item=>item.detail).map(item=>item.detail),
    ...entries.filter(item=>item.href.startsWith('/')).map(item=>item.href)]
  return new Response('<?xml version="1.0" encoding="UTF-8"?>\n'+
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
    urls.map(path=>'<url><loc>https://o8os.com'+path+'</loc></url>').join('\n')+
    '\n</urlset>',{headers:{'Content-Type':'application/xml; charset=utf-8'}})
}
