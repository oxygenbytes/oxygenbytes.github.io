import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createSatteriMarkdownProcessor } from '@astrojs/markdown-satteri'
import { mathPlugin, solutionPlugin } from '../src/lib/solution.mjs'

const processor = await createSatteriMarkdownProcessor({
  mdastPlugins: [mathPlugin],
  hastPlugins: [solutionPlugin],
})
const frontmatter = { visualization: 'leetcode/42' }
const base = 'https://github.com/oxygenbytes/notes/blob/main/'
const body = [
  '## 题目',
  '[原题](https://leetcode.cn/problems/example/ "题目链接")',
  '说明文字。',
  '## 解题思路',
  '行内公式 `$a < b$`，普通代码 `a < b`。',
  '## 交互图解',
  '[看步骤](' + base + 'visualizations/leetcode/42.json "演示")',
  '## 代码实现',
  '### **C++** 解法',
  '[查看实现](' + base + 'solutions/articles/leetcode/42.cpp "原文件")',
  '```cpp\n// <pre>### 假标题</pre>\nint answer = 42;\n```',
  '### TypeScript 解法',
  '[另一份代码](' + base + 'solutions/articles/leetcode/42.ts)',
  '~~~ts\nconst answer = 42;\n~~~',
  '其他版本　[链接](/)',
  '## 复杂度分析',
].join('\n\n\n')

test('group implementations using headings, link targets and pre nodes, keeping ids and highlighting', async () => {
  const { code, metadata } = await processor.render(body, { frontmatter })
  assert.equal(metadata.headings.length, 5)
  assert.ok(code.includes('<div class="problem-heading"><h2 id="题目">'))
  assert.ok(code.includes('title="题目链接"'))
  assert.equal(code.split('<!--solution-player-->').length, 2)
  assert.equal(code.split('class="implementation ').length, 3)
  assert.ok(code.includes('<strong id="c-解法">C++</strong>'))
  assert.ok(code.includes('<details id="typescript-解法"><summary>TypeScript</summary>'))
  assert.ok(code.includes('title="原文件"'))
  assert.ok(code.includes('id="其他版本"'))
  assert.equal(code.split('aria-label="在 GitHub 查看').length, 3)
  assert.equal(code.split('<pre ').length, 3)
  assert.ok(code.includes('astro-code'))
  assert.ok(code.includes('<math'))
  assert.ok(code.includes('<code>a &lt; b</code>'))
})

test('ordinary articles keep their headings and links, and fenced code is never math', async () => {
  const { code } = await processor.render(body + '\n\n```text\n$x$\n```')
  assert.ok(!code.includes('solution-player'))
  assert.ok(!code.includes('class="implementation'))
  assert.ok(code.includes('<h3 id="typescript-解法">'))
  assert.ok(code.includes('$x$'))
})

test('a wrong diagram or a missing source fails the build with the article key', async () => {
  for (const broken of [body.replace('42.json', '1.json'), body.replace('solutions/', 'archive/')]) {
    await assert.rejects(processor.render(broken, { frontmatter }), /leetcode\/42/)
  }
})
