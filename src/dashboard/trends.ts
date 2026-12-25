import type { Row } from '../data/history.ts'
import type { Change } from '../compare/model.ts'

type Peak = { version: number; net: number }
export function trends(all: Row[], key: keyof Row['counts'], limit: number) {
  const first = Math.max(
    0,
    all.findLastIndex((row) => !row.changes),
    limit ? all.length - limit : 0,
  )
  const rows = all.slice(first)
  let rise: Peak | null = null,
    drop: Peak | null = null
  for (const row of rows.slice(1)) {
    const net = row.changes![key].net
    if (net > 0 && net >= (rise?.net ?? 0)) rise = { version: row.version, net }
    if (net < 0 && net <= (drop?.net ?? 0)) drop = { version: row.version, net }
  }
  const net = rows.length > 1 ? rows.at(-1)!.counts[key] - rows[0].counts[key] : null
  return { rows, net, rise, drop }
}

export const directions = ['block-in', 'block-out', 'warn-in', 'warn-out'] as const
export type Flow = (typeof directions)[number]
export function flowMatches(change: Pick<Change, 'before' | 'after'>, flow: Flow) {
  const [group, direction] = flow.split('-')
  return change[direction === 'in' ? 'after' : 'before'] === group
}
