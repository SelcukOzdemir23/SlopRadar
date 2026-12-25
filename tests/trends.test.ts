import { expect, it } from 'vitest'
import { trends, flowMatches } from '../src/dashboard/trends.ts'
import type { Row } from '../src/data/history.ts'

function series(...values: (number | null)[]): Row[] {
  return values.map((n, i) => {
    const net = (n ?? 0) - (values[i - 1] ?? 0)
    return {
      version: i + 1,
      generatedAt: null,
      gapAfterVersion: null,
      counts: { block_handles: n ?? 0 },
      changes:
        n === null || i === 0
          ? null
          : { block_handles: { net, added: Math.max(net, 0), removed: Math.max(-net, 0) } },
    } as Row
  })
}
it('excludes the baseline delta and resolves ties to the latest', () => {
  const t = trends(series(0, 100, 98, 102, 106), 'block_handles', 4)
  expect(t.net).toBe(6)
  expect(t.rise).toEqual({ version: 5, net: 4 })
  expect(t.drop).toEqual({ version: 3, net: -2 })
})
it('stops at gaps and handles flat or single releases', () => {
  const t = trends(series(1, 99, null, 0), 'block_handles', 0)
  expect(t.rows).toHaveLength(2)
  expect(t.net).toBe(0)
  expect(t.rise).toBeNull()
  expect(t.drop).toBeNull()
  expect(trends(series(2), 'block_handles', 10).net).toBeNull()
})
it('counts transfers as both exits and entries, depending on direction', () => {
  const move = { before: 'warn', after: 'block' } as const
  expect(flowMatches(move, 'warn-out')).toBe(true)
  expect(flowMatches(move, 'block-in')).toBe(true)
  expect(flowMatches(move, 'warn-in')).toBe(false)
  expect(flowMatches(move, 'block-out')).toBe(false)
})
