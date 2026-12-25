import fs from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { dirname } from 'node:path'
import { flowKey, verifyManifest, verifySnapshot } from './verify.ts'

const base = 'https://ailist.flow-tube.org/v1/aislist/'
export type Get = (url: string, options: RequestInit) => Promise<Response>

export async function download(get: Get, path: string) {
  const response = await get(base + path, { redirect: 'error', signal: AbortSignal.timeout(30000) })
  if (response.status !== 200) throw Error(path + ' HTTP ' + response.status)
  return response
}

async function save(file: string, record: string) {
  await fs.mkdir(dirname(file), { recursive: true })
  const temp = file + '.' + randomUUID()
  try {
    await fs.writeFile(temp, record, { flag: 'wx' })
    await fs.rename(temp, file)
  } catch (error) {
    await fs.rm(temp, { force: true })
    throw error
  }
}

async function readLocal(file: string, key: typeof flowKey) {
  const raw = await fs.readFile(file, 'utf8').catch((error: NodeJS.ErrnoException) => {
    if (error.code !== 'ENOENT') throw error
    return undefined
  })
  if (raw === undefined) return
  const local = JSON.parse(raw)
  // The signed local version remains the rollback floor even if the list is damaged.
  const { manifest } = verifyManifest(local.envelope, key)
  return { manifest, content: local.snapshotBase64, verifiedAt: local.verifiedAt }
}

export async function update(file: string, get: Get, key = flowKey) {
  const local = await readLocal(file, key)
  const response = await download(get, 'manifest.json')
  const { envelope, manifest } = verifyManifest(await response.json(), key)
  const { version, counts, snapshot } = manifest
  if (local && local.manifest.version > version) throw Error('older version')
  if (local && local.manifest.version === version) {
    if (local.manifest.snapshot.sha256 !== snapshot.sha256) throw Error('conflicting snapshot')
    const previous = local.manifest
    if (previous.snapshot.bytes !== snapshot.bytes ||
        Object.entries(previous.counts).some(([name, value]) =>
          counts[name as keyof typeof counts] !== value)) throw Error('conflicting metadata')
    if (typeof local.content === 'string' && typeof local.verifiedAt === 'string' &&
        Number.isFinite(Date.parse(local.verifiedAt))) {
      const cached = Buffer.from(local.content, 'base64')
      try {
        verifySnapshot(cached, local.manifest)
        return { status: 'unchanged', version, counts }
      } catch {
        // Re-download once, retaining the original file until validation succeeds.
      }
    }
  }
  const bytes = Buffer.from(await (await download(get, snapshot.path)).arrayBuffer())
  verifySnapshot(bytes, manifest)
  const record = { envelope, snapshotBase64: bytes.toString('base64'), verifiedAt: new Date().toISOString() }
  await save(file, JSON.stringify(record))
  return { status: 'updated', version, counts }
}
