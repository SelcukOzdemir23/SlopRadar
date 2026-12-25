import { expect, it } from 'vitest'
import { parseHistory } from '../src/dashboard/model.ts'

const series = ['block_handles', 'block_ids', 'warn_handles', 'warn_ids']
const fill = (v: unknown) => Object.fromEntries(series.map((k) => [k, v]))
const first = { version: 1, generatedAt: null, counts: fill(1), changes: null, gapAfterVersion: null }
const last = {
  version: 2,
  generatedAt: '2026-12-25T00:00:00Z',
  counts: fill(3),
  changes: fill({ added: 3, removed: 1, net: 2 }),
  gapAfterVersion: null,
}

it('keeps all four series, including missing timestamps and transitions', () => {
  expect(parseHistory([first, last])).toEqual([first, last])
  const gap = { ...last, version: 5, changes: null, gapAfterVersion: 1 }
  expect(parseHistory([first, gap])[1].changes).toBeNull()
})
it('rejects invalid counts, gaps and chronology', () => {
  for (const bad of [
    [],
    [first, first],
    [first, { ...last, counts: fill(7) }],
    [first, { ...last, version: 5 }],
    [first, { ...last, changes: null }],
    [first, { ...last, changes: fill({ added: 1, removed: 1, net: 2 }) }],
  ]) {
    expect(() => parseHistory(bad)).toThrow()
  }
})
