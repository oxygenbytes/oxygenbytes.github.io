import { fmt } from '../../lib/simulations'

function element(cls, text) {
  const el = document.createElement('div')
  el.className = cls
  if (text !== undefined) el.textContent = text
  return el
}
function svg(tag, attrs) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag)
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v))
  return node
}
function tone(v, i) {
  return v.at.includes(i) ? ' is-at' : v.keep.includes(i) ? ' is-kept' : ''
}
function value(x) {
  return x === ' ' ? '␣' : x === null ? '∅' : fmt(x)
}
function matrix(v) {
  const grid = element('lab-grid')
  const n = Math.max(...v.data.map((row) => row.length))
  grid.style.setProperty('--cols', n)
  grid.style.setProperty('--digits', Math.max(...v.data.flat().map((x) => value(x).length), 2))
  const keep = new Set(v.keep.map((pair) => pair.join(',')))
  v.data.forEach((row, i) => {
    for (let j = 0; j < n; j++) {
      const active = v.at[0] === i && v.at[1] === j
      const state = active ? ' is-at' : keep.has(i + ',' + j) ? ' is-kept' : ''
      const box = element('lab-box' + state, j >= row.length ? '' : value(row[j]))
      if (j >= row.length) box.style.visibility = 'hidden'
      box.title = '[' + i + '][' + j + ']'
      grid.append(box)
    }
  })
  return grid
}
function graph(v) {
  const tree = v.kind === 'tree',
    n = v.data.length
  const depth = tree ? Math.max(...v.data.map((p) => p.y)) : 0
  const radius = tree ? 0 : Math.max(68, n * 10)
  const w = tree ? Math.max(180, 54 * n) : 2 * radius + 92
  const h = tree ? depth * 63 + 54 : 2 * radius + 92
  const art = svg('svg', { viewBox: '0 0 ' + w + ' ' + h, width: w, height: h, class: 'lab-graph' })
  const points = v.data.map((item, i) => {
    const angle = (i * 2 * Math.PI) / n - Math.PI / 2
    return tree
      ? [w / 2 + (i - (n - 1) / 2) * 54, 27 + item.y * 63]
      : [w / 2 + radius * Math.cos(angle), h / 2 + radius * Math.sin(angle)]
  })
  for (const [a, b] of v.edges) {
    const [x, y] = points[a],
      [u, z] = points[b]
    if (a === b) {
      art.append(
        svg('path', {
          d: 'M ' + (x + 14) + ' ' + (y - 14) + ' c 34 -47 42 31 6 14 l 7 -4 m -7 4 l 4 8',
          class: 'lab-edge',
        }),
      )
      continue
    }
    const deg = (Math.atan2(z - y, u - x) * 180) / Math.PI,
      len = Math.hypot(u - x, z - y)
    const offset = !tree && v.edges.some(([i, j]) => i === b && j === a) ? 5 : 0
    const end = len - 22
    art.append(
      svg('path', {
        d: 'M 20 0 H ' + end + (tree ? '' : ' m -7 -4 l 7 4 -7 4'),
        transform: 'translate(' + x + ' ' + y + ') rotate(' + deg + ') translate(0 ' + offset + ')',
        class: 'lab-edge',
      }),
    )
  }
  v.data.forEach((item, i) => {
    const [x, y] = points[i],
      node = svg('g', { class: 'lab-node' + tone(v, i) })
    const label = value(tree ? item.v : item)
    const t = svg('text', {
      x,
      y: y + 0.8,
      'font-size': Math.min(16, 54 / label.length),
      'text-anchor': 'middle',
      'dominant-baseline': 'central',
    })
    t.textContent = label
    node.append(svg('circle', { cx: x, cy: y, r: 19 }), t)
    art.append(node)
  })
  return art
}
function strip(v) {
  const bars = v.kind === 'bars',
    list = v.kind === 'list'
  const n = v.data.length
  const line = element('lab-strip' + (bars ? ' lab-bars' : list ? ' lab-chain' : ''))
  const max = bars ? Math.max(1, ...v.data.map((x, i) => x + (v.water[i] || 0))) : 0
  const size = Math.max(1, ...v.data.map((x) => value(x).length))
  line.style.setProperty('--n', n)
  line.style.setProperty('--cell', Math.min(210, Math.max(list ? 52 : 36, 24 + size * 10)) + 'px')
  if (size > 3 || n > 10) line.classList.add('compact')
  v.data.forEach((x, i) => {
    const cell = element('lab-item' + tone(v, i))
    if (bars) {
      const column = element('lab-column')
      const solid = element('lab-solid')
      solid.style.height = (100 * x) / max + '%'
      if (x === 0) solid.classList.add('zero')
      const marker = element('lab-bar-height', x)
      cell.append(marker)
      const height = v.water[i] || 0
      if (height) {
        const water = element('lab-water', height / max > 0.16 ? '+' + height : '')
        water.title = '水深 ' + height
        water.style.height = (100 * height) / max + '%'
        column.append(water)
      }
      column.append(solid)
      cell.append(column)
    } else cell.append(element('lab-box', value(x)))
    cell.append(element('lab-idx', i))
    line.append(cell)
  })
  if (list && v.loop >= 0) {
    const path = element('lab-loop')
    path.style.left = (100 * (v.loop + 0.5)) / n + '%'
    path.style.right = 50 / n + '%'
    if (v.loop === n - 1) path.style.right = '3%'
    line.append(path)
    line.classList.add('cyclic')
  }
  return line
}
export function renderView(v) {
  const wrap = element('lab-view')
  if (v.name) wrap.append(element('lab-label', v.name))
  const plot =
    v.data.length === 0
      ? element('lab-empty', '∅')
      : v.kind === 'tree' || v.kind === 'graph'
        ? graph(v)
        : v.kind === 'grid'
          ? matrix(v)
          : strip(v)
  wrap.append(plot)
  return wrap
}
