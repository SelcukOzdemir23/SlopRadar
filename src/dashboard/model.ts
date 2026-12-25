import { z } from 'zod'
import type { Row } from '../data/history.ts'

export const keys = ['block_handles', 'warn_handles', 'block_ids', 'warn_ids'] as const
const change = z.object({ added: z.int().nonnegative(), removed: z.int().nonnegative(), net: z.int() })
const schema = z
  .array(
    z.object({
      version: z.int().positive(),
      generatedAt: z.iso.datetime().nullable(),
      gapAfterVersion: z.int().positive().nullable(),
      counts: z.record(z.enum(keys), z.int().nonnegative()),
      changes: z.record(z.enum(keys), change).nullable(),
    }),
  )
  .min(1)

export function parseHistory(input: unknown): Row[] {
  const rows = schema.parse(input)
  rows.forEach((row, i) => {
    const prior = rows[i - 1]
    if (!prior || row.version > prior.version + 1) {
      if (row.changes || row.gapAfterVersion !== (prior?.version ?? null)) throw Error('Invalid gap')
      return
    }
    if (row.version !== prior.version + 1 || row.gapAfterVersion || !row.changes)
      throw Error('Invalid order')
    for (const key of keys) {
      const { added, removed, net } = row.changes[key]
      if (added - removed !== net || prior.counts[key] + net !== row.counts[key])
        throw Error('Invalid totals')
    }
  })
  return rows
}
