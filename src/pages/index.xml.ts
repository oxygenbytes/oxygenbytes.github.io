import {published,href,section} from '../lib/notes'
const escape=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
export async function GET({site}:{site:URL}){
 const notes=(await published()).filter(p=>section(p)!=='about')
 const body=notes.map(p=>{
  const link=escape(new URL(href(p),site).href)
  return '<item><title>'+escape(p.data.title)+'</title><link>'+link+'</link><guid>'+link+'</guid><pubDate>'+p.data.date.toUTCString()+'</pubDate><description>'+escape(p.data.summary||p.data.topic)+'</description></item>'
 }).join('')
 return new Response('<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>oxygenbytes</title><link>'+site+'</link><description>Zxq 的技术笔记</description>'+body+'</channel></rss>',{headers:{'Content-Type':'application/rss+xml'}})
}
