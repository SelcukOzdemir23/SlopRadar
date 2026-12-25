import { expect, it } from 'vitest'
import { readFile } from 'node:fs/promises'
import { key, release, workspace } from './fixtures.ts'
import { update } from '../src/data/update.ts'

it('accepts signed original bytes, retains source and separates counters', async () => {
  const file = workspace()
  const { get, data, envelope } = release(1, { future: true }, { future: true })
  expect(await update(file, get, key)).toEqual({ status: 'updated', version: 1,
    counts: { block_handles: 1, block_ids: 1, warn_handles: 0, warn_ids: 0 } })
  const saved = JSON.parse(await readFile(file, 'utf8'))
  expect(saved.envelope).toEqual(envelope)
  expect(saved.verifiedAt).toBeTruthy()
  expect(Buffer.from(saved.snapshotBase64, 'base64').toString()).toEqual(data)
})
