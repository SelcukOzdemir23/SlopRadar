import fs from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { gzipSync } from 'node:zlib'
import { download, update, type Get } from './update.ts'
import { flowKey, verifyFile, verifyManifest, verifySnapshot } from './verify.ts'
import { derive, members, type Row } from './history.ts'

async function readRelease(file: string, key: typeof flowKey) {
  const record = JSON.parse(await fs.readFile(file, 'utf8'))
  const { envelope, manifest } = verifyManifest(record.envelope, key)
  const data = verifySnapshot(Buffer.from(record.snapshotBase64, 'base64'), manifest)
  return { envelope, manifest, version: manifest.version, sets: members(data) }
}

export async function archive(dir: string, get: Get, key = flowKey) {
  const staging = await fs.mkdtemp(join(tmpdir(), 'aislist-build-'))
  const latest = join(dir, 'latest.json')
  const candidate = join(staging, 'latest.json')
  try {
    const existing = await fs.copyFile(latest, candidate).then(() => true, (error: NodeJS.ErrnoException) => {
      if (error.code !== 'ENOENT') throw error
      return false
    })
    const index = join(dir, 'history.json')
    const history: Row[] = existing ? JSON.parse(await fs.readFile(index, 'utf8')) : []
    if (!existing && (await fs.readdir(dir).catch((error: NodeJS.ErrnoException) => {
      if (error.code !== 'ENOENT') throw error
      return []
    })).some(name => name !== '.git')) throw Error('missing archive snapshot')
    const prior = existing ? await readRelease(latest, key) : undefined
    if (prior && history.at(-1)?.version !== prior.version) throw Error('inconsistent archive index')
    const { status, version } = await update(candidate, get, key)
    if (status === 'unchanged') return { status, version, rows: history.length }

    const current = await readRelease(candidate, key)
    const additions = await derive(current.manifest, current.sets, prior, async entry => {
      const bytes = Buffer.from(await (await download(get, entry.path)).arrayBuffer())
      verifyFile(bytes, entry)
      await fs.writeFile(join(staging, entry.to + '.json.gz'), gzipSync(bytes))
      return bytes
    })
    history.push(...additions)
    // Publish only a complete working tree. The data branch commit is the transaction.
    await fs.mkdir(join(dir, 'deltas'), { recursive: true })
    await fs.mkdir(join(dir, 'releases'), { recursive: true })
    for (const name of await fs.readdir(staging)) {
      if (name.endsWith('.gz')) await fs.copyFile(join(staging, name), join(dir, 'deltas', name))
    }
    await fs.copyFile('DATA_LICENSE.md', join(dir, 'DATA_LICENSE.md'))
    await fs.writeFile(join(dir, 'releases', version + '.json'), JSON.stringify(current.envelope))
    await fs.writeFile(index, JSON.stringify(history, null, 2) + '\n')
    await fs.copyFile(candidate, latest)
    return { status, version, rows: history.length }
  } finally {
    await fs.rm(staging, { recursive: true, force: true })
  }
}
