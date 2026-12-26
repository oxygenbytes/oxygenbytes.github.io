import Slugger from 'github-slugger'
import katex from 'katex'

const notes = 'https://github.com/oxygenbytes/notes/blob/main/'
const languages = { cpp: 'C++', ts: 'TypeScript', js: 'JavaScript', java: 'Java', go: 'Go' }
const text = (value) => ({ type: 'text', value })
const element = (tagName, properties, ...children) => ({ type: 'element', tagName, properties, children })
const significant = (node) => node.type !== 'text' || node.value.trim()
function singleLink(node) {
  if (node?.tagName !== 'p') return
  const children = node.children.filter(significant)
  if (children.length === 1 && children[0].tagName === 'a') return children[0]
}

// Parse the project's inline math convention before HTML escaping and highlighting.
export const mathPlugin = {
  name: 'inline-formulas',
  inlineCode(node, ctx) {
    const match = node.value.match(/^([$]{1,2})([^$]+)\1$/)
    if (!match) return
    const value = katex.renderToString(match[2], { displayMode: match[1].length === 2, output: 'mathml' })
    ctx.replaceNode(node, { type: 'html', value })
  },
}

function implementation(id, title, link, code, primary) {
  const lang =
    code.properties.dataLanguage ?? code.properties['data-language'] ?? link.properties.href.split('.').at(-1)
  const language = languages[lang] ?? lang
  const label = title === '参考实现' || title === language + ' 解法' ? language : language + ' · ' + title
  const source = {
    ...link,
    properties: { ariaLabel: '在 GitHub 查看 ' + label + ' 源码', ...link.properties },
  }
  if (primary) {
    const header = element('div', {}, element('strong', { id }, text(label)), source)
    return element('div', { class: 'implementation primary' }, header, code)
  }
  const details = element('details', { id }, element('summary', {}, text(label)), code)
  return element('div', { class: 'implementation alternate' }, details, source)
}

// Work on top-level nodes only. Nested examples and highlighted code are opaque.
// A comment marks the insertion point for Astro's interactive component.
export const solutionPlugin = {
  name: 'solution-sections',
  before(root, ctx) {
    const key = ctx.data.astro?.frontmatter.visualization
    if (!key) return
    const blocks = root.children.filter(significant)
    const slugger = new Slugger()
    let section,
      problems = 0,
      diagrams = 0,
      versions = 0
    for (const [index, block] of blocks.entries()) {
      if (block.tagName === 'h2') {
        section = ctx.textContent(block)
        slugger.slug(section)
        if (section !== '题目') continue
        const paragraph = blocks[index + 1]
        const link = singleLink(paragraph)
        if (!link?.properties.href?.startsWith('https://leetcode.cn/problems/')) continue
        ctx.replaceNode(block, element('div', { class: 'problem-heading' }, block, link))
        ctx.removeNode(paragraph)
        problems++
      } else if (
        section === '交互图解' &&
        singleLink(block)?.properties.href === notes + 'visualizations/' + key + '.json'
      ) {
        ctx.replaceNode(block, { type: 'comment', value: 'solution-player' })
        diagrams++
      } else if (section === '代码实现' && block.tagName === 'h3') {
        const paragraph = blocks[index + 1]
        const link = singleLink(paragraph)
        const code = blocks[index + 2]
        const title = ctx.textContent(block)
        if (!link?.properties.href?.startsWith(notes + 'solutions/') || code?.tagName !== 'pre') {
          throw Error(key + ' 缺少独立的源码链接或代码块 ' + title)
        }
        const id = block.properties.id || slugger.slug(title)
        ctx.replaceNode(block, implementation(id, title, link, code, versions++ === 0))
        ctx.removeNode(paragraph)
        ctx.removeNode(code)
      } else if (block.tagName === 'p' && ctx.textContent(block).startsWith('其他版本　')) {
        ctx.setProperty(block, 'id', '其他版本')
      }
    }
    if (problems !== 1 || diagrams !== 1 || !versions) {
      throw Error(key + ' 需要唯一的原题链接、图解链接和至少一份实现')
    }
  },
}
