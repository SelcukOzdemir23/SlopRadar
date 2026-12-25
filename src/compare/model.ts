import type { Index } from '../explorer/lookup.ts'
export type Unit = 'handles' | 'ids'
type Status = 'absent' | 'block' | 'warn'
export type Change = {
  value: string
  before: Status
  after: Status
  type: 'added' | 'removed' | 'moved'
}

export function compare(
  data: Pick<Index, 'start' | 'version' | 'changes'>,
  from: number,
  to: number,
  unit: Unit,
): Change[] {
  if (
    !Number.isInteger(from) ||
    !Number.isInteger(to) ||
    from < data.start ||
    to > data.version ||
    from >= to
  )
    throw Error('Invalid range')
  const endpoints = new Map<string, { before: Status; after: Status }>()
  let expected = to
  for (const diff of data.changes) {
    if (diff.to > to) continue
    if (diff.to <= from) break
    if (diff.to !== expected--) throw Error('Missing version')
    // Resolve both sides of each transfer before merging with later releases.
    const step = new Map<string, { before: Status; after: Status }>()
    for (const group of ['block', 'warn'] as const) {
      for (const op of ['add', 'remove'] as const) {
        for (const value of diff[group][unit][op]) {
          const pair = step.get(value) ?? { before: 'absent', after: 'absent' }
          pair[op === 'add' ? 'after' : 'before'] = group
          step.set(value, pair)
        }
      }
    }
    for (const [value, pair] of step) {
      const later = endpoints.get(value)
      if (later && pair.after !== later.before) throw Error('Inconsistent transition')
      endpoints.set(value, { before: pair.before, after: later?.after ?? pair.after })
    }
  }
  if (expected !== from) throw Error('Incomplete range')
  const result: Change[] = []
  for (const [value, { before, after }] of endpoints) {
    if (before !== after)
      result.push({
        value,
        before,
        after,
        type: before === 'absent' ? 'added' : after === 'absent' ? 'removed' : 'moved',
      })
  }
  return result.sort((a, b) => a.value.localeCompare(b.value, 'en'))
}

export function downloadText(
  format: 'csv' | 'json',
  changes: Change[],
  from: number,
  to: number,
  unit: Unit,
) {
  const meta = {
    from,
    to,
    unit,
    source: 'AiSList by Override92 via Flow https://github.com/Override92/AiSList',
    license: 'CC BY-NC 4.0 https://creativecommons.org/licenses/by-nc/4.0/',
    transformation: 'Filtered release comparison',
  }
  if (format === 'json') return JSON.stringify({ ...meta, changes }, null, 2)
  const quote = (v: string | number) => {
    const text = String(v)
    return '"' + (/^[=+@\-\t\r]/.test(text) ? "'" : '') + text.replaceAll('"', '""') + '"'
  }
  return [
    ['value', 'before', 'after', 'type', ...Object.keys(meta)].join(','),
    ...changes.map((c) =>
      [c.value, c.before, c.after, c.type, ...Object.values(meta)].map(quote).join(','),
    ),
  ].join('\r\n')
}
