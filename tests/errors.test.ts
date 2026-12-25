import { expect, it, vi } from 'vitest'
import fs from 'node:fs/promises'
import { dirname } from 'node:path'
import { key, release, workspace } from './fixtures.ts'
import { update } from '../src/data/update.ts'

const counts = { block_handles: 1, block_ids: 1, warn_handles: 0, warn_ids: 0 }
const bad = {
  signature: release(2, {}, {}, { sig: 'AAAA' }),
  key: release(2, {}, {}, { key_id: 'unknown' }),
  schema: release(2, { schema: 2 }),
  list: release(2, { list: 'aimusic' }),
  source: release(2, { source: {} }),
  totals: release(2, { counts: { ...counts, block_ids: 0 } }),
  duplicate: release(2, { counts: { ...counts, warn_handles: 2 } }, { warn: { handles: ['b','b'], ids: [] } }),
  overlap: release(2, { counts: { ...counts, warn_handles: 1 } }, { warn: { handles: ['example'], ids: [] } }),
  version: release(2, {}, { version: 1 }),
  identifier: release(2, {}, { block: { handles: ['x'], ids: ['bad'] } }),
}
for (const existing of [false, true]) {
  for (const problem of [...Object.keys(bad), 'http', 'timeout', 'hash', 'size', 'rename']) {
    it('preserves state on ' + problem + ', existing=' + existing, async () => {
      const file = workspace()
      if (existing) await update(file, release().get, key)
      const before = existing ? await fs.readFile(file) : null
      const { get, data } = bad[problem as keyof typeof bad] ?? release(2)
      if (problem === 'http') {
        const valid = release(2)
        get.mockResolvedValueOnce(new Response(JSON.stringify(valid.envelope), { status: 503 }))
      }
      if (problem === 'timeout') get.mockRejectedValueOnce(new Error('timeout'))
      if (problem === 'hash' || problem === 'size') {
        get.mockResolvedValueOnce(new Response(JSON.stringify(release(2).envelope)))
           .mockResolvedValueOnce(new Response(problem === 'size' ? '' : data.replace('example','changed')))
      }
      if (problem === 'rename') vi.spyOn(fs, 'rename').mockRejectedValueOnce(new Error('disk full'))
      try {
        await expect(update(file, get, key)).rejects.toThrow()
        if (existing) expect(await fs.readFile(file)).toEqual(before)
        expect(await fs.readdir(dirname(file))).toEqual(existing ? ['state.json'] : [])
      } finally {
        vi.restoreAllMocks()
      }
    })
  }
}
