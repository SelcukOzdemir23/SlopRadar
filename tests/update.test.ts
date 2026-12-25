import { expect, it } from 'vitest'
import { readFile, writeFile } from 'node:fs/promises'
import { key, release, workspace } from './fixtures.ts'
import { update } from '../src/data/update.ts'

it('skips a healthy repeat and installs a newer version once', async () => {
  const file = workspace()
  await update(file, release().get, key)
  const { get } = release(2)
  expect(await update(file, get, key)).toMatchObject({ status: 'updated', version: 2 })
  const before = await readFile(file)
  expect((await update(file, get, key)).status).toBe('unchanged')
  expect(get).toHaveBeenCalledTimes(3)
  expect(await readFile(file)).toEqual(before)
})

it('rejects rollback and conflicting content at the same version', async () => {
  const file = workspace()
  await update(file, release(2).get, key)
  const before = await readFile(file)
  for (const bad of [release(1), release(2, {}, { extra: 1 }),
    release(2, { counts: { block_handles: 0, block_ids: 1, warn_handles: 0, warn_ids: 0 } })]) {
    await expect(update(file, bad.get, key)).rejects.toThrow()
    expect(await readFile(file)).toEqual(before)
  }
})

it('repairs only with verified bytes and an intact local signature', async () => {
  const file = workspace()
  const { get, data } = release()
  await update(file, get, key)
  const saved = JSON.parse(await readFile(file, 'utf8'))
  saved.snapshotBase64 = 'AAAA'
  await writeFile(file, JSON.stringify(saved))
  const broken = release()
  broken.get.mockResolvedValueOnce(new Response(JSON.stringify(broken.envelope)))
    .mockResolvedValueOnce(new Response('broken'))
  await expect(update(file, broken.get, key)).rejects.toThrow()
  expect(await readFile(file, 'utf8')).toEqual(JSON.stringify(saved))
  get.mockClear()
  expect((await update(file, get, key)).status).toBe('updated')
  expect(get).toHaveBeenCalledTimes(2)
  expect(JSON.parse(await readFile(file, 'utf8')).snapshotBase64).toBe(Buffer.from(data).toString('base64'))
  saved.envelope.sig = 'AAAA'
  await writeFile(file, JSON.stringify(saved))
  await expect(update(file, get, key)).rejects.toThrow()
  expect(await readFile(file, 'utf8')).toEqual(JSON.stringify(saved))
})
