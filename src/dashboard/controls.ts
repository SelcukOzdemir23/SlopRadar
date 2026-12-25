import { scaleLinear } from 'd3-scale'
import type { Row } from '../data/history.ts'

const el = (id: string) => document.getElementById(id)!
const lang = document.documentElement.lang
const tr = lang === 'tr'
const labels = {
  block_handles: tr ? 'Engellenen kullanıcı adları' : 'Blocklisted handles',
  warn_handles: tr ? 'Uyarı alan kullanıcı adları' : 'Warnlisted handles',
  block_ids: tr ? 'Engellenen kanal kimlikleri' : 'Blocklisted channel IDs',
  warn_ids: tr ? 'Uyarı alan kanal kimlikleri' : 'Warnlisted channel IDs',
}
const rows: Row[] = JSON.parse(document.querySelector<HTMLElement>('.workspace')!.dataset.rows!)
const slider = el('slider') as HTMLInputElement
const table = Array.from(document.querySelectorAll<HTMLTableRowElement>('tbody tr')).reverse()
const format = (n: number) => n.toLocaleString(lang)
const signed = (n: number) => (n > 0 ? '+' : '') + format(n)
const end = rows.length - 1
let selected = end
let key: keyof typeof labels = 'block_handles'
let expanded = false
const x = (i: number) => (end ? i / end : 0.5)
const y = scaleLinear().range([1, 0])

function chart() {
  const data = rows.map((row) => row.counts[key])
  const low = Math.min(...data)
  const high = Math.max(...data)
  const pad = Math.max(1, (high - low) * 0.07)
  y.domain([Math.max(0, low - pad), high + pad]).nice(5)
  const ticks = y.ticks(5).filter(Number.isInteger)
  el('axes').innerHTML = ticks
    .map((n) => `<span style="top:${y(n) * 100}%">${format(n)}</span>`)
    .join('')
  const stride = Math.max(1, Math.ceil(end / 6))
  el('ticks').innerHTML = rows
    .map((row, i) =>
      i === end || (i % stride === 0 && end - i >= stride * 0.6)
        ? `<span style="left:${x(i) * 100}%">v${row.version}</span>`
        : '',
    )
    .join('')
  let paths = ''
  let start = 0
  let line = ''
  rows.forEach((_, i) => {
    line += (line ? ' L' : 'M') + x(i) * 1000 + ' ' + y(data[i]) * 200
    if (i === end || !rows[i + 1].changes) {
      paths += `<path d="${line} L${x(i) * 1000} 200 L${x(start) * 1000} 200Z" fill="url(#wash)"/>
        <path d="${line} l0.01 0" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" fill="none"/>`
      start = i + 1
      line = ''
    }
  })
  el('paths').innerHTML = paths
}

function show(index: number) {
  selected = Math.min(end, Math.max(0, index))
  const row = rows[selected]
  const delta = row.changes?.[key]
  const total = format(row.counts[key])
  slider.value = String(selected)
  slider.setAttribute('aria-valuetext', 'v' + row.version + ', ' + total)
  el('total').textContent = total
  el('current').textContent = 'v' + row.version
  el('range').textContent = 'v' + row.version + ' · ' + (tr ? 'seçili' : 'selected')
  const start = Math.max(0, selected - 15)
  el('barCaption').textContent =
    (tr ? 'Eklenen ve çıkarılan' : 'Additions and removals') +
    ' · v' +
    rows[start].version +
    '–v' +
    row.version
  el('latest').hidden = selected !== end
  el('difference').textContent = delta ? signed(delta.net) : ''
  el('difference').className = delta && delta.net < 0 ? 'negative' : 'positive'
  el('versus').textContent = delta ? (tr ? 'önceki sürüme göre' : 'vs v' + (row.version - 1)) : ''
  el('prev').toggleAttribute('disabled', selected === 0)
  el('next').toggleAttribute('disabled', selected === end)
  el('cursor').style.left = x(selected) * 100 + '%'
  el('cursor').style.setProperty('--point', y(row.counts[key]) * 100 + '%')
  const values = delta ? [format(delta.added), format(delta.removed), signed(delta.net)] : []
  document.querySelectorAll('dd').forEach((cell, i) => (cell.textContent = values[i] ?? '—'))
  const bars = rows.slice(start, selected + 1).map((r) => r.changes?.[key])
  const max = Math.max(1, ...bars.flatMap((d) => (d ? [d.added, d.removed] : [])))
  el('bars').innerHTML = bars
    .map(
      (d) =>
        `<span><b style="height:${d ? (d.added / max) * 48 : 0}%"></b><i style="height:${d ? (d.removed / max) * 48 : 0}%"></i></span>`,
    )
    .join('')
}

function render() {
  const active = (name: string) =>
    document.querySelector<HTMLElement>(`[data-${name}][aria-pressed=true]`)!.dataset[name]
  key = (active('list') + '_' + active('unit')) as keyof typeof labels
  el('series').textContent = labels[key]
  table.forEach((line, i) => {
    const row = rows[i]
    const delta = row.changes?.[key]
    const values = [
      format(row.counts[key]),
      delta && signed(delta.added),
      delta && signed(-delta.removed || 0),
      delta && signed(delta.net),
    ]
    values.forEach((v, j) => (line.cells[j + 1].textContent = v || '—'))
    line.hidden = !expanded && end - i >= 5
  })
  el('more').hidden = rows.length <= 5
  chart()
  show(selected)
}
document.querySelectorAll<HTMLButtonElement>('[data-unit], [data-list]').forEach((button) => {
  button.onclick = () => {
    button
      .parentElement!.querySelectorAll('button')
      .forEach((b) => b.setAttribute('aria-pressed', String(b === button)))
    render()
  }
})
el('prev').onclick = () => show(selected - 1)
el('next').onclick = () => show(selected + 1)
slider.oninput = () => show(slider.valueAsNumber)
el('more').onclick = () => {
  expanded = !expanded
  el('more').setAttribute('aria-expanded', String(expanded))
  el('more').textContent = expanded
    ? tr
      ? 'Daha az göster'
      : 'Show fewer'
    : tr
      ? 'Tüm sürümler'
      : 'Show all releases'
  render()
}
el('theme').onclick = () => {
  const root = document.documentElement
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light'
  try {
    localStorage.setItem('theme', root.dataset.theme)
  } catch {}
}
render()
