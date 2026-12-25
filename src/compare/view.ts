import { directions, flowMatches, type Flow } from '../dashboard/trends.ts'
import { compare, downloadText, type Change, type Unit } from './model.ts'
import { loadIndex } from '../explorer/index.ts'
import { lookup, type Index } from '../explorer/lookup.ts'

const el = (id: string) => document.getElementById(id)!
const tr = document.documentElement.lang === 'tr'
const t = (en: string, turkish: string) => (tr ? turkish : en)
const statuses = {
  block: t('Blocklist', 'Engel'),
  warn: t('Warnlist', 'Uyarı'),
  absent: t('Not listed', 'Listede yok'),
}
const from = el('from') as HTMLSelectElement
const to = el('to') as HTMLSelectElement
const query = el('narrow') as HTMLInputElement
const filters = document.querySelectorAll<HTMLButtonElement>('[data-filter]')
const units = document.querySelectorAll<HTMLButtonElement>('[data-kind]')
let data: Index
let changes: Change[] = []
let matches: Change[] = []
let unit: Unit = 'handles'
let filter = 'all'
let flow: Flow | undefined
const chip = el('flow-chip')
const directionLabels = {
  'block-in': t('Entered blocklist', 'Engel listesine girenler'),
  'block-out': t('Left blocklist', 'Engel listesinden çıkanlar'),
  'warn-in': t('Entered warnlist', 'Uyarı listesine girenler'),
  'warn-out': t('Left warnlist', 'Uyarı listesinden çıkanlar'),
}
chip.onclick = () => {
  flow = undefined
  refresh()
  query.focus()
}
let page = 0
const size = 10
const number = (value: number) => value.toLocaleString(document.documentElement.lang)
const notice = el('cmp-notice')

function row(change: Change) {
  const entry = document.createElement('details')
  const line = document.createElement('summary')
  line.className = 'cmp-row ' + change.type
  const name = document.createElement('b')
  name.textContent = (unit === 'handles' ? '@' : '') + change.value
  line.append(name)
  for (const state of [change.before, change.after]) {
    const text = document.createElement('span')
    text.textContent = statuses[state]
    text.className = state
    line.append(text)
  }
  const events = document.createElement('p')
  const link = document.createElement('a')
  link.href =
    'https://www.youtube.com/' +
    (unit === 'handles' ? '@' : 'channel/') +
    encodeURIComponent(change.value)
  link.target = '_blank'
  link.rel = 'noopener noreferrer'
  link.textContent = t('Open on YouTube ↗', 'YouTube’da aç ↗')
  entry.ontoggle = () => {
    if (!entry.open || events.textContent) return
    const history = lookup(data, { kind: unit, value: change.value }).events
    events.textContent =
      t('Archive', 'Arşiv') +
      ' · ' +
      history.map(([v, state]) => 'v' + v + ' ' + statuses[state]).join(' / ')
  }
  entry.append(line, events, link)
  return entry
}

function paint() {
  const start = page * size
  const list = el('diff-list')
  list.replaceChildren(...matches.slice(start, start + size).map(row))
  if (!matches.length)
    list.textContent = t('No changes match these filters.', 'Bu filtrelere uyan değişiklik yok.')
  el('amount').textContent = matches.length
    ? `${number(start + 1)}–${number(Math.min(start + size, matches.length))} / ${number(matches.length)}`
    : '0'
  el('back').toggleAttribute('disabled', !page)
  el('forward').toggleAttribute('disabled', start + size >= matches.length)
  for (const id of ['csv', 'json']) el(id).toggleAttribute('disabled', !matches.length)
}
function search() {
  page = 0
  const q = query.value.trim().replace(/^@/, '').normalize('NFC').toLowerCase()
  matches = changes.filter(
    (c) => (filter === 'all' || filter === c.type) && (!q || c.value.toLowerCase().includes(q)),
  )
  paint()
}
function refresh(recalculate = true) {
  notice.textContent = ''
  for (const option of to.options) option.disabled = +option.value <= +from.value
  if (+to.value <= +from.value) to.value = String(+from.value + 1)
  if (recalculate) {
    changes = compare(data, +from.value, +to.value, unit)
    const direction = flow
    chip.hidden = !direction
    if (direction) {
      changes = changes.filter((c) => flowMatches(c, direction))
      chip.textContent = directionLabels[direction] + ' ×'
      chip.setAttribute(
        'aria-label',
        t('Remove filter ', 'Filtreyi kaldır ') + directionLabels[direction],
      )
    }
  }
  for (const button of units) button.setAttribute('aria-pressed', String(unit === button.dataset.kind))
  const totals = { all: changes.length, added: 0, removed: 0, moved: 0 }
  for (const change of changes) totals[change.type]++
  filters.forEach((button, i) => {
    const key = button.dataset.filter as keyof typeof totals
    button.setAttribute('aria-pressed', String(key === filter))
    button.querySelector('b')!.textContent = number(totals[key])
    if (i)
      el('cmp-grid').querySelectorAll<HTMLElement>('.spectrum i')[i - 1].style.flex = String(totals[key])
  })
  el('column').textContent =
    unit === 'handles' ? t('Handle', 'Kullanıcı adı') : t('Channel ID', 'Kanal kimliği')
  el('before').textContent = 'v' + from.value
  el('after').textContent = 'v' + to.value
  const hash =
    '#compare?' +
    new URLSearchParams({ from: from.value, to: to.value, unit, filter, ...(flow ? { flow } : {}) })
  history.replaceState(null, '', hash)
  document.querySelector<HTMLAnchorElement>('.tools a')!.hash = hash
  search()
}
let navigation = 0
async function route() {
  const ticket = ++navigation
  const [section, params] = location.hash.split('?')
  const active = section === '#compare'
  el('home').hidden = active
  el('compare').hidden = !active
  document.body.classList.toggle('comparing', active)
  document.title =
    (active
      ? t('Compare releases', 'Sürümleri karşılaştır')
      : t('Check a YouTube channel', 'YouTube kanalı sorgula')) + ' · SlopRadar'
  if (!active) {
    document.querySelector<HTMLAnchorElement>('.tools a')!.hash = ''
    if (section) document.getElementById(section.slice(1))?.scrollIntoView()
    return
  }
  window.scrollTo(0, 0)
  el('cmp-title').focus({ preventScroll: true })
  el('copy-range').hidden = true
  el('cmp-grid').hidden = true
  query.value = ''
  notice.textContent = t('Loading verified changes…', 'Doğrulanmış farklar yükleniyor…')
  try {
    const index = await loadIndex()
    if (ticket !== navigation) return
    data = index
    if (data.start === data.version) {
      notice.textContent = t('Two consecutive releases are needed.', 'İki ardışık sürüm gerekiyor.')
      return
    }
    const args = new URLSearchParams(params)
    const a = Number(args.get('from') ?? data.version - 1),
      b = Number(args.get('to') ?? data.version)
    const valid =
      Number.isInteger(a) && Number.isInteger(b) && a >= data.start && b <= data.version && a < b
    from.value = String(valid ? a : data.version - 1)
    to.value = String(valid ? b : data.version)
    flow = valid ? directions.find((d) => d === args.get('flow')) : undefined
    unit = args.get('unit') === 'ids' ? 'ids' : 'handles'
    filter =
      Array.from(filters).find((btn) => btn.dataset.filter === args.get('filter'))?.dataset.filter ??
      'all'
    refresh()
    notice.textContent = valid
      ? ''
      : t(
          'Range unavailable. Showing the last two releases.',
          'Aralık kullanılamıyor. Son iki sürüm gösteriliyor.',
        )
    el('copy-range').hidden = false
    el('cmp-grid').hidden = false
  } catch {
    if (ticket === navigation)
      notice.textContent = t(
        'Unable to load changes. Reload to try again.',
        'Farklar yüklenemedi. Sayfayı yenileyip tekrar dene.',
      )
  }
}
from.onchange = to.onchange = () => refresh()
units.forEach(
  (btn) =>
    (btn.onclick = () => {
      unit = btn.dataset.kind as Unit
      query.value = ''
      refresh()
    }),
)
filters.forEach(
  (btn) =>
    (btn.onclick = () => {
      filter = btn.dataset.filter!
      refresh(false)
    }),
)
query.oninput = search
for (const [id, step] of [
  ['back', -1],
  ['forward', 1],
] as const) {
  el(id).onclick = () => {
    page += step
    paint()
    el('diff-list').querySelector('summary')?.focus()
  }
}
el('copy-range').onclick = async () => {
  try {
    await navigator.clipboard.writeText(location.href)
    notice.textContent = t(
      'Link copied without search text.',
      'Bağlantı arama metni olmadan kopyalandı.',
    )
  } catch {
    notice.textContent = location.href
  }
}
for (const format of ['csv', 'json'] as const)
  el(format).onclick = () => {
    const text = downloadText(format, matches, +from.value, +to.value, unit)
    const link = document.createElement('a')
    link.href = URL.createObjectURL(
      new Blob([text], { type: format === 'csv' ? 'text/csv;charset=utf-8' : 'application/json' }),
    )
    link.download = `AiSList-${from.value}-${to.value}-${unit}.${format}`
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }
window.addEventListener('hashchange', route)
void route()
