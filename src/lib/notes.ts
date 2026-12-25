import {getCollection,type CollectionEntry} from 'astro:content'
export type Note = CollectionEntry<'notes'>
export const route = (p:Note)=> p.data.path || p.id.replace(/\.mdx?$/,'')
export const href = (p:Note)=>'/'+route(p)+'/'
export const date = (p:Note)=>p.data.date.toISOString().slice(0,10)
export const section=(p:Note)=>route(p).split('/')[0]
export const published=async()=> (await getCollection('notes',p=>!p.data.draft)).map(p=>{
  if(!['leetcode','swordoffer'].includes(section(p)))return p
  return {...p,data:{...p.data,tags:[...new Set([...p.data.tags,p.data.topic])]}}
}).sort((a,b)=>date(b).localeCompare(date(a)))
export const groups:Record<string,string>={posts:'技术文章',leetcode:'LeetCode',swordoffer:'剑指 Offer',archives:'时间归档',tags:'标签',categories:'分类'}
