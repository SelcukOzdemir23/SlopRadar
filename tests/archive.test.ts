import { createHash } from 'node:crypto'
import { readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'
import { gunzipSync } from 'node:zlib'
import { expect, it, vi } from 'vitest'
import { key, release, workspace } from './fixtures.ts'
import { archive } from '../src/data/archive.ts'

const empty = { add: [], remove: [] }
const move = {
  block: { handles: { add: ['example'], remove: [] }, ids: empty },
  warn: { handles: { add: [], remove: ['example'] }, ids: empty },
}
function publication(to: number, changes = {}, override?: string) {
  const delta = JSON.stringify({ schema: 1, list: 'aislist', from: to - 1, to, ...move, ...changes })
  const path = 'delta/' + to + '.json'
  const sha256 = createHash('sha256').update(delta).digest('hex')
  const current = release(to, { deltas: [{ to, path, bytes: Buffer.byteLength(delta), sha256 }] })
  const get = vi.fn(async (url: string) => url.endsWith(path)
    ? new Response(override ?? delta) : current.get(url))
  return { get, delta }
}

async function history(dir: string) {
  return JSON.parse(await readFile(join(dir, 'history.json'), 'utf8'))
}

it('reverses a warning to block transfer and retains signed evidence', async () => {
  const dir = workspace()
  const { get, delta } = publication(3)
  await archive(dir, get, key)
  const [old, now] = await history(dir)
  expect(old).toMatchObject({ version: 2, generatedAt: null, changes: null,
    counts: { block_handles: 0, warn_handles: 1, block_ids: 1, warn_ids: 0 } })
  expect(now.changes.warn_handles).toEqual({ added: 0, removed: 1, net: -1 })
  expect(now.changes.block_handles.net).toBe(1)
  expect(gunzipSync(await readFile(join(dir, 'deltas/3.json.gz'))).toString()).toBe(delta)
  expect(await readFile(join(dir, 'DATA_LICENSE.md'), 'utf8')).toContain('CC BY-NC')
  expect(await readdir(join(dir, 'releases'))).toEqual(['3.json'])
})

it('skips repeats, extends a continuous history and records gaps', async () => {
  const dir = workspace()
  const first = release(1)
  await archive(dir, first.get, key)
  first.get.mockClear()
  expect((await archive(dir, first.get, key)).status).toBe('unchanged')
  expect(first.get).toHaveBeenCalledTimes(1)
  const same = { handles: empty, ids: empty }
  await archive(dir, publication(2, { block: same, warn: same }).get, key)
  await archive(dir, publication(6).get, key)
  const rows = await history(dir)
  expect(rows.map((r: {version: number}) => r.version)).toEqual([1, 2, 5, 6])
  expect(rows[2]).toMatchObject({ gapAfterVersion: 2, changes: null })
  expect(rows[1].changes.block_ids.net).toBe(0)
})

it('preserves prior state on invalid or contradictory transitions and rollback', async () => {
  const dir = workspace()
  await archive(dir, release(2).get, key)
  const previous = await readFile(join(dir, 'latest.json'))
  for (const bad of [
    release(1), release(2, {}, { changed: true }), publication(3), publication(4, { from: 1 }),
    publication(4, {}, 'bad'), publication(4, {}, 'x'.repeat(publication(4).delta.length)),
    publication(4, { block: { handles: { add: ['absent'], remove: [] }, ids: empty } }),
    publication(4, { warn: { handles: { add: [], remove: ['x','x'] }, ids: empty } }),
  ]) {
    await expect(archive(dir, bad.get, key)).rejects.toThrow()
    expect(await readFile(join(dir, 'latest.json'))).toEqual(previous)
    expect(await history(dir)).toHaveLength(1)
  }
})

it('does not create an archive on network failure or unsafe delta path', async () => {
  const dir = workspace()
  const get = publication(3).get
  const interrupted = async (url: string) => url.includes('/delta/') ? new Response('', { status: 503 }) : get(url)
  await expect(archive(dir, interrupted, key)).rejects.toThrow('503')
  const invalid = release(3, { deltas: [{ to: 3, bytes: 1, sha256: '0'.repeat(64), path: '../3.json' }] })
  await expect(archive(dir, invalid.get, key)).rejects.toThrow('invalid delta path')
  expect(invalid.get).toHaveBeenCalledTimes(2)
  await expect(readdir(dir)).rejects.toMatchObject({ code: 'ENOENT' })
})
