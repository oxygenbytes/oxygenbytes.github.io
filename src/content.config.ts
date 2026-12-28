import {defineCollection} from 'astro:content'
import {glob} from 'astro/loaders'
import {z} from 'astro/zod'
const notes=defineCollection({
 loader:glob({pattern:['posts/**/*.md','leetcode/**/*.md','swordoffer/**/*.md'],base:'../notes',generateId:({entry})=>entry}),
 schema:z.object({title:z.string(),date:z.coerce.date(),path:z.string().optional(),visualization:z.string().optional(),interactive:z.literal('proxy-chain').optional(),editionOf:z.string().optional(),draft:z.boolean().default(false),topic:z.string(),tags:z.array(z.string()).default([]),summary:z.string().default('')})
})
export const collections={notes}
