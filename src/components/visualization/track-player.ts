import type { Diagram } from '../../lib/diagram'
import { loadTrack, type Edit } from '../../lib/simulations'

type Config = Extract<Diagram['simulation'], { type: 'track' }> & { values: number[] }

export async function mountTrack(root: HTMLElement) {
  const find = <T extends Element = HTMLElement>(selector: string) => root.querySelector<T>(selector)!
  const config: Config = JSON.parse(root.dataset.config!)
  const { parse, simulate } = await loadTrack(config.algorithm)
  const samples = [config.values, ...config.examples]
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[data-sample]')]
  const form = find<HTMLFormElement>('form')
  const editor = find<HTMLInputElement>('form input')
  const editButton = find<HTMLButtonElement>('.edit')
  const hint = find('.hint')
  const change = find<HTMLButtonElement>('.change')
  const diff = find('.comparison')
  const board = find('.array')
  const viewport = find('.viewport')
  const arc = find('.current-arc')
  const prior = find('.prior')
  const landing = find('.landing')
  const cells = [...root.querySelectorAll<HTMLElement>('.place')].map((el) => ({
    el,
    input: el.querySelector('input')!,
    label: el.querySelector('span')!,
  }))
  const lines = [...root.querySelectorAll<HTMLElement>('.line')]
  const percent = (ratio: number) => ratio * 100 + '%'
  let data = config.values

  function line(index: number, calculation: string, label: string, state = '') {
    const row = lines[index]
    row.className = 'line ' + state
    row.children[1].textContent = calculation
    row.children[2].textContent = label
  }

  function run(values: number[], edit?: Edit, start = edit?.index ?? 0) {
    data = values
    const { frames, comparison } = simulate(data, edit)
    const last = data.length - 1
    const center = (index: number) => percent((index + 0.5) / data.length)
    const sample = samples.findIndex((arr) => arr.join() === data.join())
    tabs.forEach((tab, i) => tab.setAttribute('aria-pressed', String(i === sample)))
    diff.hidden = !edit
    diff.textContent = comparison
    change.hidden = !edit && sample !== 0
    const pivot = edit?.index ?? config.pivot
    const target = edit?.from ?? config.alternate
    change.textContent = `把 ${config.field}[${pivot}] 改${edit ? '回' : '成'} ${target}`
    change.onclick = () => update(pivot, target)
    board.style.setProperty('--size', String(data.length))
    const digits = Math.max(...data).toString().length
    board.style.setProperty('--cell', Math.max(44, 15 + digits * 11) + 'px')
    board.style.setProperty('--font', digits > 3 ? '15px' : digits > 2 ? '18px' : '23px')
    cells.forEach(({ el, input }, j) => {
      el.hidden = j > last
      if (j <= last && (input.valueAsNumber !== data[j] || document.activeElement !== input)) {
        input.value = String(data[j])
      }
    })

    function draw(k: number) {
      const frame = frames[k]
      const { cursor: i, boundary: end, destination: dest, previous: oldDest } = frame
      cells.forEach(({ el, label }, j) => {
        el.classList.toggle('scanning', j === i)
        el.classList.toggle('reachable', j <= end)
        el.classList.toggle('blocked', j === i && frame.blocked)
        label.textContent = j === i ? frame.cursorLabel : String(j)
      })
      board.style.setProperty('--end', percent(last ? end / last : 0))
      board.style.setProperty('--center', center(end))
      find('.frontier').textContent = frame.boundaryLabel
      arc.hidden = dest === i
      prior.hidden = oldDest === dest || oldDest === i
      prior.style.left = arc.style.left = center(i)
      prior.style.width = percent((oldDest - i) / data.length)
      arc.style.width = percent((dest - i) / data.length)
      landing.style.setProperty('--mid', center((i + dest) / 2))
      landing.textContent = frame.caption
      find('.guide').textContent = frame.guide
      frame.lines.forEach(({ calculation, label, state }, index) => line(index, calculation, label, state))
      find('.reason').textContent = frame.note
      // Follow the scan only inside a wide array. Never move the article vertically.
      const width = viewport.clientWidth
      const x = ((i + 0.5) * board.offsetWidth) / data.length
      if (x < viewport.scrollLeft + 32 || x > viewport.scrollLeft + width - 32) {
        viewport.scrollLeft = x - width / 2
      }
    }

    root.dispatchEvent(
      new CustomEvent('walk-trace', {
        bubbles: true,
        detail: { count: frames.length, start, draw },
      }),
    )
  }

  function setEditor(open: boolean) {
    form.hidden = !open
    editButton.setAttribute('aria-expanded', String(open))
    editButton.textContent = open ? '取消' : '编辑数组'
    if (open) {
      hint.classList.remove('error')
      editor.removeAttribute('aria-invalid')
      editor.value = data.join(', ')
      editor.select()
    }
  }

  function update(index: number, to: number, from = data[index]) {
    if (to === data[index]) return
    setEditor(false)
    run(data.with(index, to), from === to ? undefined : { index, from }, index)
  }

  tabs.forEach(
    (tab, index) =>
      (tab.onclick = () => {
        setEditor(false)
        run(samples[index])
      }),
  )
  editButton.onclick = () => setEditor(Boolean(form.hidden))
  editor.onkeydown = (event) => {
    if (event.key === 'Escape') {
      setEditor(false)
      editButton.focus()
    }
  }
  form.onsubmit = (event) => {
    event.preventDefault()
    const values = parse(editor.value, config)
    if (!values) {
      hint.classList.add('error')
      editor.setAttribute('aria-invalid', 'true')
      editor.focus()
      return
    }
    setEditor(false)
    const changes = values.flatMap((v, i) => (data[i] === v ? [] : [i]))
    if (data.length === values.length && changes.length === 1) update(changes[0], values[changes[0]])
    else run(values)
    editButton.focus()
  }
  cells.forEach(({ input }, j) => {
    let baseline = data[j]
    input.onfocus = () => {
      baseline = data[j]
      input.select()
    }
    input.oninput = () => {
      if (input.validity.valid) update(j, input.valueAsNumber, baseline)
      else if (input.value) input.reportValidity()
    }
    input.onblur = () => {
      input.value = String(data[j])
    }
    input.onkeydown = (e) => {
      if (e.key === 'Enter') input.blur()
    }
  })
  root.hidden = false
  run(data)
}
