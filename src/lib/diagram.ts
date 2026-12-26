import { readFileSync } from 'node:fs'
import { z } from 'astro/zod'

const cell = z.object({
  value: z.string(),
  state: z.enum(['axis', 'current', 'kept', 'target', 'unused', 'blank']).optional(),
  water: z.number().int().min(0).optional(),
  above: z.string().optional(),
  below: z.string().optional(),
})
const moduleName = z.string().regex(/^[a-z][a-z0-9-]*$/)
const diagram = z.object({
  title: z.string(),
  example: z.string(),
  kind: z.enum(['bars', 'graph', 'array', 'tree', 'matrix', 'list', 'rows']),
  simulation: z
    .discriminatedUnion('type', [
      z.object({
        type: z.literal('algorithm'),
        group: moduleName,
        algorithm: z.string().regex(/^[A-Za-z][A-Za-z0-9_]*$/),
        fields: z.array(z.string().min(1)).min(1),
        question: z.string().min(1),
        variants: z.array(z.array(z.unknown())).length(2),
      }),
      z.object({
        type: z.literal('track'),
        algorithm: moduleName,
        field: z.string().min(1),
        preset: z.string().min(1),
        lines: z.array(z.string().min(1)).min(1),
        capacity: z.number().int().positive(),
        min: z.number().int(),
        max: z.number().int(),
        pivot: z.number().int().nonnegative(),
        alternate: z.number().int(),
        examples: z.array(z.array(z.number().int()).min(1)),
      }),
    ])
    .optional(),
  steps: z
    .array(
      z.object({
        rows: z.array(z.array(cell).min(1)).min(1),
        edges: z.array(z.tuple([z.number().int().nonnegative(), z.number().int().nonnegative()])).optional(),
        region: z.tuple([z.number().nonnegative(), z.number().positive(), z.number().positive()]).optional(),
        watch: z.string().min(1).optional(),
        caption: z.string().min(1),
        arrow: z.tuple([z.number().int().nonnegative(), z.number().int().nonnegative()]).optional(),
      }),
    )
    .min(2),
})
export type Diagram = z.infer<typeof diagram>

export function loadDiagram(key: string) {
  if (!/^(leetcode|swordoffer)\/[\da-z-]+$/.test(key)) throw Error('非法图解路径 ' + key)
  return diagram.parse(JSON.parse(readFileSync('../notes/visualizations/' + key + '.json', 'utf8')))
}
