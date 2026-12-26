import { htmlToHast } from 'satteri'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
const root = path.resolve('dist')
const files = fs.readdirSync(root, { recursive: true })
const pages = new Map()
for (const file of files.filter((f) => f.endsWith('.html'))) {
  const html = fs.readFileSync(path.join(root, file), 'utf8')
  const ids = new Set(Array.from(html.matchAll(/\sid="([^"]+)"/g), (m) => m[1]))
  pages.set(file, { html, ids })
}
const origin = 'https://oxygenbytes.github.io'
for (const [file, { html }] of pages) {
  for (const [, link] of html.matchAll(/<(?:a|img|link)\s[^>]*?(?:href|src)="([^"]*)"/g)) {
    const url = new URL(link.replaceAll('&amp;', '&'), new URL(file, origin))
    if (url.origin !== origin) continue
    const target =
      decodeURIComponent(url.pathname.slice(1)) + (url.pathname.endsWith('/') ? 'index.html' : '')
    assert(fs.existsSync(path.join(root, target)), file + ' missing ' + link)
    if (url.hash && pages.has(target))
      assert(
        pages.get(target).ids.has(decodeURIComponent(url.hash.slice(1))),
        file + ' missing anchor ' + link,
      )
  }
}
const rss = fs.readFileSync('dist/index.xml', 'utf8')
const items = Array.from(rss.matchAll(/<guid>(.*?)<\/guid>/g), (m) => m[1])
assert.equal(new Set(items).size, items.length, 'Duplicate article address')
const count = ['posts', 'leetcode', 'swordoffer'].reduce(
  (n, folder) =>
    n + fs.readdirSync('../notes/' + folder, { recursive: true }).filter((f) => f.endsWith('.md')).length,
  0,
)
assert.equal(items.length, count, 'Content count does not match RSS')
assert(!files.some((f) => f.endsWith('WechatIMG4.jpeg') || f.includes('.git/')))
console.log('Checked ' + pages.size + ' HTML pages and ' + count + ' RSS entries')

// Check the rendered DOM independently of whitespace and HTML attribute ordering.
function* elements(parent) {
  for (const child of parent.children) {
    if (child.type !== 'element') continue
    yield child
    // Highlighted spans can contain arbitrary user text. Only the pre matters.
    if (child.tagName !== 'pre') yield* elements(child)
  }
}
const hasClass = (node, name) => node.properties.className?.includes(name)
const sections = ['题目', '解题思路', '交互图解', '代码实现', '复杂度分析']
const sources = new Set()
let solutions = 0
for (const [file, { html, ids }] of pages) {
  if (!ids.has('交互图解') || !/^(leetcode|swordoffer)\//.test(file)) continue
  const nodes = [...elements(htmlToHast(html))]
  const outline = nodes.find((n) => n.tagName === 'nav' && n.properties.ariaLabel === '目录')
  assert(outline, file + ' 缺少目录')
  const links = [...elements(outline)].filter((n) => n.tagName === 'a')
  assert.deepEqual(
    links.map((n) => n.properties.href),
    sections.map((s) => '#' + s),
    file + ' 题解目录不完整',
  )
  const heading = nodes.find((n) => hasClass(n, 'problem-heading'))
  assert(
    heading &&
      [...elements(heading)].some((n) => n.properties.href?.startsWith('https://leetcode.cn/problems/')),
    file + ' 原题链接缺失',
  )
  const at = (id) => nodes.findIndex((n) => n.properties.id === id)
  const players = nodes.filter((n) => 'dataWalk' in n.properties)
  assert.equal(players.length, 1, file + ' 缺少播放器')
  const position = nodes.indexOf(players[0])
  assert(at('交互图解') < position && position < at('代码实现'), file + ' 图解位置错误')
  assert(nodes.filter((n) => 'dataFrame' in n.properties).length >= 2, file + ' 缺少步骤')
  const code = nodes.slice(at('代码实现'), at('复杂度分析'))
  const versions = code.filter((n) => hasClass(n, 'implementation'))
  assert(
    versions.length && versions.length === code.filter((n) => n.tagName === 'pre').length,
    file + ' 实现数量有误',
  )
  for (const [i, version] of versions.entries()) {
    const children = [...elements(version)]
    assert(hasClass(version, i ? 'alternate' : 'primary'), file + ' 实现顺序有误')
    assert.equal(children.filter((n) => n.tagName === 'details').length, i ? 1 : 0, file + ' 折叠版本有误')
    assert.equal(children.filter((n) => n.tagName === 'pre').length, 1, file + ' 应有一段代码')
    const anchors = children.filter((n) => n.tagName === 'a')
    assert.equal(anchors.length, 1, file + ' 需要独立的源码链接')
    const { href, ariaLabel } = anchors[0].properties
    assert(
      href.startsWith('https://github.com/oxygenbytes/notes/blob/main/solutions/') &&
        ariaLabel?.includes('GitHub'),
      file + ' 源码链接有误',
    )
    assert(!sources.has(href), file + ' 重复的源码链接 ' + href)
    sources.add(href)
  }
  solutions++
}
const diagrams = fs
  .readdirSync('../notes/visualizations', { recursive: true })
  .filter((f) => f.endsWith('.json'))
assert.equal(solutions, diagrams.length, '题解和图解数量不匹配')
console.log('Checked ' + solutions + ' solution pages and ' + sources.size + ' individual source links')
