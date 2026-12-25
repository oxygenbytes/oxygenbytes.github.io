import fs from 'node:fs'
import path from 'node:path'
const base='https://oxygenbytes.github.io/'
const legacy=JSON.parse(fs.readFileSync('scripts/legacy.json','utf8'))
const pages=fs.readdirSync('dist',{recursive:true}).filter(f=>f.endsWith('index.html')).map(f=>f.slice(0,-10))
const esc=s=>s.replaceAll('&','&amp;')
fs.writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+pages.map(p=>'<url><loc>'+esc(new URL(p,base).href)+'</loc></url>').join('')+'</urlset>')
fs.writeFileSync('dist/robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'sitemap.xml\n')
fs.writeFileSync('dist/.nojekyll','')
function redirect(from,to,fragment=''){
 const dir=path.join('dist',from)
 if(fs.existsSync(path.join(dir,'index.html')))return
 fs.mkdirSync(dir,{recursive:true})
 const target=path.relative(dir,path.join('dist',to)).split(path.sep).join('/')+'/'+fragment
 fs.writeFileSync(path.join(dir,'index.html'),'<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>目录已更新</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url='+target+'"><a href="'+target+'">前往更新后的目录</a></html>')
}
for(const slug of ['learning','add-button'])redirect('posts/thoughts/'+slug,'notes','#'+slug)
for(const key of ['posts/redis/redis','posts/cs/regex','posts/algorithms/sort','tags/排序'])redirect(key,'posts')
for(const dir of ['posts','leetcode','swordoffer','tags/leetcode','tags/swordoffer']){
 const count=(fs.readFileSync('dist/'+dir+'/index.html','utf8').match(/class="row"/g)||[]).length
 for(let n=1;n<=Math.ceil(count/15)+(dir==='posts'?1:0);n++)redirect(dir+'/page/'+n,dir)
}
const missing=legacy.filter(p=>!fs.existsSync(path.join('dist',p,'index.html')))
if(missing.length)throw new Error('缺少旧站页面 '+missing.join(', '))
console.log('Checked '+legacy.length+' legacy URLs. Sitemap includes '+pages.length+' pages.')
