import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
const root=path.resolve('dist')
const files=fs.readdirSync(root,{recursive:true})
const pages=new Map()
for(const file of files.filter(f=>f.endsWith('.html'))){
  const html=fs.readFileSync(path.join(root,file),'utf8')
  const ids=new Set(Array.from(html.matchAll(/\sid="([^"]+)"/g),m=>m[1]))
  pages.set(file,{html,ids})
}
const origin='https://oxygenbytes.github.io'
for(const [file,{html}] of pages){
  for(const [,link] of html.matchAll(/<(?:a|img|link)\s[^>]*?(?:href|src)="([^"]*)"/g)){
    const url=new URL(link.replaceAll('&amp;','&'),new URL(file,origin))
    if(url.origin!==origin)continue
    const target=decodeURIComponent(url.pathname.slice(1))+(url.pathname.endsWith('/')?'index.html':'')
    assert(fs.existsSync(path.join(root,target)),file+' missing '+link)
    if(url.hash && pages.has(target))assert(pages.get(target).ids.has(decodeURIComponent(url.hash.slice(1))),file+' missing anchor '+link)
  }
}
const rss=fs.readFileSync('dist/index.xml','utf8')
const items=Array.from(rss.matchAll(/<guid>(.*?)<\/guid>/g),m=>m[1])
assert.equal(new Set(items).size,items.length,'Duplicate article address')
const count=['posts','leetcode','swordoffer'].reduce((n,folder)=>n+fs.readdirSync('../notes/'+folder,{recursive:true}).filter(f=>f.endsWith('.md')).length,0)
assert.equal(items.length,count,'Content count does not match RSS')
assert(!files.some(f=>f.endsWith('WechatIMG4.jpeg')||f.includes('.git/')))
console.log('Checked '+pages.size+' HTML pages and '+count+' RSS entries')
