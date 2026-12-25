import { generateKeyPairSync, createHash, sign } from 'node:crypto'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { onTestFinished, vi } from 'vitest'

const { publicKey, privateKey } = generateKeyPairSync('ed25519')
export const key = { id: 'test', publicKey }

export function workspace() {
  const dir = mkdtempSync(join(tmpdir(), 'aislist-'))
  onTestFinished(() => rmSync(dir, { recursive: true, force: true }))
  return join(dir, 'state.json')
}

export function release(version = 1, changes = {}, entries = {}, extra = {}) {
  const data = JSON.stringify({
    schema: 1, version, list: 'aislist',
    block: { handles: ['example'], ids: ['UC' + 'a'.repeat(22)] },
    warn: { handles: [], ids: [] }, ...entries,
  })
  const payload = Buffer.from(JSON.stringify({
    schema: 1, version, list: 'aislist', generated_at: '2026-12-25T10:47:17Z',
    snapshot: { path: 'snapshot/' + version + '.json', bytes: Buffer.byteLength(data),
      sha256: createHash('sha256').update(data).digest('hex') },
    counts: { block_handles: 1, block_ids: 1, warn_handles: 0, warn_ids: 0 },
    source: { name: 'AiSList', commit: 'a'.repeat(40), license: 'CC BY-NC 4.0',
      homepage: 'https://aisloplist.com', repo: 'https://github.com/Override92/AiSList' },
    ...changes,
  }, null, 2))
  const envelope = { key_id: key.id, payload: payload.toString('base64'),
    sig: sign(null, payload, privateKey).toString('base64'), ...extra }
  const get = vi.fn(async (url: string) => new Response(url.endsWith('manifest.json')
    ? JSON.stringify(envelope) : data))
  return { get, data, envelope }
}
