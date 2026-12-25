type Kind = 'handles' | 'ids'
type Group = 'block' | 'warn'
type Status = Group | 'absent'
type Channel = { kind: Kind; value: string }
type Delta = { to: number } & Record<Group, Record<Kind, { add: string[]; remove: string[] }>>
export type Index = { examples?: string[]; version: number; start: number; changes: Delta[] } & Record<
  Group,
  Record<Kind, string[]>
>

const id = /^UC[A-Za-z0-9_-]{22}$/
export function parseChannel(input: string): Channel | null {
  let raw = input.trim()
  if (id.test(raw)) return { kind: 'ids', value: raw }
  if (!raw.startsWith('@')) {
    const match = raw.match(
      /^(?:https?:\/\/)?(?:(?:www|m|music)\.)?youtube\.com\/(@[^/?#]+|channel\/[^/?#]+)(?:\/(?:videos|shorts|streams|playlists|community|featured|about|live|posts))?\/?(?:[?#].*)?$/i,
    )
    if (!match) return null
    raw = match[1]
    if (raw.startsWith('channel/')) {
      const value = raw.slice(8)
      return id.test(value) ? { kind: 'ids', value } : null
    }
  }
  try {
    const value = decodeURIComponent(raw.slice(1)).normalize('NFC').toLowerCase()
    return /^[^\s/%?#@\\\p{Cc}]{1,64}$/u.test(value) ? { kind: 'handles', value } : null
  } catch {
    return null
  }
}

export function lookup(index: Index, { kind, value }: Channel) {
  const status: Status = index.block[kind].includes(value)
    ? 'block'
    : index.warn[kind].includes(value)
      ? 'warn'
      : 'absent'
  const events: [number, Status][] = []
  let before: Status = status
  for (const diff of index.changes) {
    const block = diff.block[kind],
      warn = diff.warn[kind]
    const previous = block.remove.includes(value)
      ? 'block'
      : warn.remove.includes(value)
        ? 'warn'
        : block.add.includes(value) || warn.add.includes(value)
          ? 'absent'
          : null
    if (previous) {
      events.push([diff.to, before])
      before = previous
    }
  }
  if (before !== 'absent') events.push([index.start, before])
  return { status, events }
}
