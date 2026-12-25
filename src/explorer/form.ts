import { parseChannel, lookup, type Index } from './lookup.ts'
const form = document.querySelector<HTMLFormElement>('#lookup')!
const input = document.querySelector<HTMLInputElement>('#channel')!
const output = document.getElementById('match')!
const tr = document.documentElement.lang === 'tr'
const t = (en: string, turkish: string) => (tr ? turkish : en)
const labels = {
  block: t('On the blocklist', 'Engel listesinde'),
  warn: t('On the warnlist', 'Uyarı listesinde'),
  absent: t('Not listed', 'Listede yok'),
}
const actions = {
  block: t('Added to blocklist', 'Engel listesine eklendi'),
  warn: t('Added to warnlist', 'Uyarı listesine eklendi'),
  absent: t('Removed from list', 'Listeden çıkarıldı'),
}
let cache: Promise<Index> | undefined
let request = 0
function clear() {
  request++
  output.replaceChildren()
  input.removeAttribute('aria-invalid')
}
function render(index: Index, channel: NonNullable<ReturnType<typeof parseChannel>>) {
  const { events, status } = lookup(index, channel)
  const title = document.createElement('h2')
  title.textContent =
    (channel.kind === 'handles' ? '@' : '') +
    channel.value +
    ' · ' +
    labels[status] +
    ' · v' +
    index.version
  const note = document.createElement('p')
  note.textContent =
    'AiSList · v' +
    index.start +
    '–v' +
    index.version +
    ' · ' +
    t('Only this identifier is checked.', 'Yalnızca bu tanımlayıcı kontrol edildi.')
  if (status === 'absent')
    note.textContent +=
      ' ' +
      t(
        'An unlisted channel can still publish AI content.',
        'Listede olmayan bir kanal da yapay zekâ içeriği yayımlayabilir.',
      )
  const list = document.createElement('ol')
  for (const [version, state] of events) {
    const item = document.createElement('li')
    const marker = document.createElement('b')
    marker.textContent = 'v' + version
    item.append(marker, version === index.start ? labels[state] : actions[state])
    list.append(item)
  }
  output.replaceChildren(title, note)
  if (events.length) output.append(list)
}
async function search(example = false) {
  clear()
  const ticket = request
  let channel = parseChannel(input.value)
  if (!example && !channel) {
    input.setAttribute('aria-invalid', 'true')
    output.textContent = t(
      'Enter an @handle, channel ID or YouTube channel link. Video URLs are not supported.',
      '@kullanıcıadı, kanal kimliği veya YouTube kanal bağlantısı gir. Video bağlantıları desteklenmiyor.',
    )
    input.focus()
    return
  }
  output.textContent = t('Loading the local search index…', 'Arama dizini indiriliyor…')
  try {
    cache ??= fetch(form.dataset.url!, { signal: AbortSignal.timeout(45000) })
      .then(async (response) => {
        if (!response.ok) throw Error()
        const data: Index = await response.json()
        if (data.version !== Number(form.dataset.version)) throw Error()
        return data
      })
      .catch((error) => {
        cache = undefined
        throw error
      })
    const data = await cache
    if (ticket !== request) return
    if (example) {
      const choices = data.examples?.length
        ? data.examples
        : (data.changes.find((d) => d.block.handles.add.length)?.block.handles.add ?? data.block.handles)
      if (!choices.length) throw Error()
      input.value = '@' + choices[Math.floor(Math.random() * choices.length)]
      channel = parseChannel(input.value)
    }
    if (!channel) throw Error()
    render(data, channel)
  } catch {
    if (ticket === request)
      output.textContent = t(
        'Could not load this release. Refresh and try again.',
        'Bu sürüm yüklenemedi. Sayfayı yenileyip tekrar dene.',
      )
  }
}
input.oninput = clear
input.onkeydown = (event) => {
  if (event.key === 'Escape') {
    input.value = ''
    clear()
  }
}
form.onsubmit = (e) => {
  e.preventDefault()
  void search()
}
form.querySelector('button')!.disabled = false
document.getElementById('example')!.onclick = () => void search(true)
