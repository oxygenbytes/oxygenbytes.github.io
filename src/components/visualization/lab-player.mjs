import { fmt, parse, encode, run, editableField, loadGroup } from '../../lib/simulations'
import { renderView } from './lab-view.mjs'

const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b)
function text(tag, content, cls = '') {
  const node = document.createElement(tag)
  node.textContent = content
  node.className = cls
  return node
}
function changeLabel(fields, values, baseline) {
  return fields
    .flatMap((name, i) => {
      let a = baseline[i],
        b = values[i]
      if (equal(a, b)) return []
      while (Array.isArray(a) && Array.isArray(b) && a.length === b.length) {
        const diff = a.flatMap((x, k) => (equal(x, b[k]) ? [] : [k]))
        if (diff.length !== 1) break
        const k = diff[0]
        name += '[' + k + ']'
        a = a[k]
        b = b[k]
      }
      return [name + '   ' + fmt(a) + ' → ' + fmt(b)]
    })
    .join('   ·   ')
}
function divergence(original, current) {
  const n = Math.min(original.length, current.length)
  for (let i = 0; i < n; i++) {
    const a = original[i],
      b = current[i]
    if (a.note !== b.note || !equal(a.vars, b.vars)) return i
  }
  if (original.length !== current.length) return Math.min(n, current.length - 1)
  return Math.max(
    0,
    current.findIndex((f, i) => !equal(f.views, original[i].views)),
  )
}
function renderVars(parent, vars, previous) {
  const cells = Object.entries(vars).map(([key, x]) => {
    const cell = document.createElement('div')
    const before = previous?.[key]
    cell.append(text('span', key))
    const line = document.createElement('div')
    if (before !== undefined && !equal(before, x) && fmt(before).length + fmt(x).length < 14) {
      line.append(text('span', fmt(before) + ' → ', 'lab-before'))
    }
    line.append(text('b', fmt(x)))
    cell.append(line)
    return cell
  })
  parent.replaceChildren(...cells)
}
function outcome(container, result, prior, done) {
  const value = fmt(result)
  const nodes = []
  if (prior !== undefined) {
    const old = fmt(prior)
    if (value !== old) nodes.push(text('span', '原例'), text('b', old, 'lab-before'))
    else nodes.push(text('span', '结果相同'))
  }
  if (!nodes.length || nodes.length > 1) nodes.push(text('span', done ? '返回' : '最终结果'))
  nodes.push(text('b', value))
  if (value.length > 56 || fmt(prior).length > 56) {
    const expand = document.createElement('details')
    const summary = text(
      'summary',
      Array.isArray(result) ? '展开结果（' + result.length + ' 项）' : '展开完整结果',
    )
    expand.append(summary)
    if (prior !== undefined) expand.append(text('div', '原例　' + fmt(prior), 'lab-before'))
    expand.append(text('div', '当前　' + value))
    container.replaceChildren(expand)
  } else container.replaceChildren(...nodes)
}
// Only input cells can be changed. In particular a write pointer may already
// have overwritten part of a row, and a computed DP row is never an editor.
function editableRow(plot, view, values, names, submit) {
  if (!['list', 'strip', 'bars', 'grid'].includes(view.kind)) return false
  const field = editableField(view, values)
  if (field < 0) return false
  const source = values[field]
  const matrix = view.kind === 'grid'
  const chars = typeof source === 'string'
  const columns = matrix ? Math.max(...source.map((row) => row.length)) : 1
  const cells = plot.querySelectorAll(view.kind === 'bars' ? '.lab-bar-height' : '.lab-box')
  let editable = false
  cells.forEach((el, index) => {
    const i = Math.floor(index / columns),
      j = index % columns
    const old = matrix ? source[i]?.[j] : source[i]
    if (typeof old !== 'number' && !(typeof old === 'string' && old.length === 1)) return
    editable = true
    const input = document.createElement('input')
    input.type = 'text'
    input.className = 'lab-inline'
    input.autocomplete = 'off'
    input.setAttribute('aria-label', '修改 ' + names[field] + '[' + i + ']' + (matrix ? '[' + j + ']' : ''))
    const numeric = typeof old === 'number'
    input.maxLength = numeric ? 11 : 1
    input.value = old === ' ' ? '␣' : String(old)
    input.onfocus = () => input.select()
    input.onkeydown = (e) => {
      if (e.key === 'Escape') {
        input.value = String(old)
        input.blur()
      }
      if (e.key === 'Enter') input.blur()
    }
    input.onchange = () => {
      const str = input.value === '␣' ? ' ' : input.value
      input.value = old === ' ' ? '␣' : String(old)
      if (str === String(old) || str === '') return
      const next = structuredClone(values)
      if (matrix) next[field][i][j] = str
      else if (chars) next[field] = source.slice(0, i) + str + source.slice(i + 1)
      else next[field][i] = str
      submit(next)
    }
    el.replaceChildren(input)
  })
  return editable
}
export async function mount(root) {
  const config = JSON.parse(root.dataset.config)
  const { algorithms } = await loadGroup(config.group)
  const find = (s) => root.querySelector(s)
  const form = find('form'),
    fields = [...form.querySelectorAll('input')]
  const cases = [...root.querySelectorAll('[data-case]')]
  const scene = find('.lab-scene'),
    delta = find('.lab-delta'),
    error = find('.lab-error')
  const [base, alt] = config.variants
  const original = run(algorithms, config, base)
  let last = base
  function play(values) {
    const isOriginal = equal(values, base)
    const { frames, result } = isOriginal ? original : run(algorithms, config, values)
    const start = isOriginal ? 0 : divergence(original.frames, frames)
    cases.forEach((b, i) => b.setAttribute('aria-pressed', String(equal(config.variants[i], values))))
    fields.forEach((field, i) => {
      field.value = encode(values[i])
      field.parentElement.classList.toggle('different', !equal(values[i], base[i]))
    })
    error.hidden = true
    last = values
    delta.hidden = isOriginal
    if (!isOriginal) {
      const label = text('span', changeLabel(config.fields, values, base))
      const go = text('button', '查看第 ' + (start + 1) + ' 步')
      go.type = 'button'
      go.onclick = () => seek(start)
      delta.replaceChildren(label, go)
    }
    const draw = (k) => {
      const frame = frames[k]
      const positions = [...scene.children].map((el) => el.scrollLeft)
      scene.replaceChildren(...frame.views.map((v) => renderView(v)))
      let canEdit = false
      for (const [j, el] of [...scene.children].entries()) {
        if (
          editableRow(el, frame.views[j], values, config.fields, (next) => {
            fields.forEach((field, i) => (field.value = encode(next[i])))
            form.requestSubmit()
          })
        )
          canEdit = true
        el.scrollLeft = positions[j] || 0
        const focus = el.querySelector('.is-at')
        if (focus && el.scrollWidth > el.clientWidth) {
          const x = focus.getBoundingClientRect().left - el.getBoundingClientRect().left
          if (x < 0 || x + focus.getBoundingClientRect().width > el.clientWidth)
            el.scrollLeft += x - el.clientWidth / 2
        }
      }
      find('.lab-guide').hidden = !canEdit
      renderVars(find('.lab-vars'), frame.vars, frames[k - 1]?.vars)
      const note = find('.lab-note')
      note.replaceChildren(text('div', frame.note))
      const other = original.frames[k]
      if (!isOriginal && k === start && other) {
        const differences = Object.keys(other.vars).filter((key) => !equal(frame.vars[key], other.vars[key]))
        const old =
          other.note !== frame.note
            ? other.note
            : differences
                .slice(0, 3)
                .map((key) => key + ' = ' + fmt(other.vars[key]))
                .join('，')
        if (old) note.append(text('div', '原例同一步  ' + old, 'original-step'))
      }
      const res = find('.lab-result')
      res.hidden = isOriginal && k < frames.length - 1
      if (!res.hidden) outcome(res, result, isOriginal ? undefined : original.result, k === frames.length - 1)
    }
    function seek(start) {
      root.dispatchEvent(
        new CustomEvent('walk-trace', { bubbles: true, detail: { count: frames.length, start, draw } }),
      )
    }
    seek(start)
  }
  cases.forEach((button, i) => (button.onclick = () => play(i ? alt : base)))
  form.onsubmit = (e) => {
    e.preventDefault()
    try {
      play(
        parse(
          fields.map((f) => f.value),
          config,
        ),
      )
    } catch (err) {
      error.textContent =
        (err instanceof TypeError ? '请检查输入格式。' : err.message) + ' 图解仍显示上次运行。'
      error.hidden = false
    }
  }
  form.onkeydown = (e) => {
    if (e.key === 'Escape') {
      fields.forEach((f, i) => (f.value = encode(last[i])))
      error.hidden = true
      root.closest('[data-walk]').focus({ preventScroll: true })
    }
  }
  form.oninput = () => {
    error.hidden = true
  }
  root.hidden = false
  play(base)
}
