import { readFileSync, readdirSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { last, snapshot, rows, source } from '../dashboard/load.ts'
import { verifyFile, verifyManifest, flowKey } from '../data/verify.ts'
import { members, reverse } from '../data/history.ts'
import type { Index } from '../explorer/lookup.ts'

export function GET() {
  const dir = '.cache/archive'
  const files = new Map<number, { sha256: string; bytes: number; path: string }>()
  for (const name of readdirSync(dir + '/releases')) {
    const { manifest } = verifyManifest(
      JSON.parse(readFileSync(dir + '/releases/' + name, 'utf8')),
      flowKey,
    )
    for (const entry of manifest.deltas) {
      if (files.has(entry.to) && files.get(entry.to)?.sha256 !== entry.sha256)
        throw Error('Conflicting history')
      files.set(entry.to, entry)
    }
  }
  const sets = members(snapshot)
  const changes: Index['changes'] = []
  let start = last.version
  for (const row of [...rows].reverse()) {
    if (!row.changes) break
    const file = files.get(row.version)
    if (!file) throw Error('Missing signed delta')
    const bytes = gunzipSync(readFileSync(dir + '/deltas/' + row.version + '.json.gz'))
    verifyFile(bytes, file)
    reverse(sets, bytes, row.version)
    const { to, block, warn } = JSON.parse(bytes.toString())
    changes.push({ to, block, warn })
    start = to - 1
  }
  const seen = new Set<string>()
  const examples = new Set<string>()
  for (const diff of changes) {
    const touched = new Set([
      ...diff.block.handles.add,
      ...diff.block.handles.remove,
      ...diff.warn.handles.add,
      ...diff.warn.handles.remove,
    ])
    for (const handle of touched) {
      if (seen.has(handle)) examples.add(handle)
      seen.add(handle)
    }
  }
  return Response.json({
    examples: [...examples],
    source,
    license: 'https://creativecommons.org/licenses/by-nc/4.0/',
    modifications: 'Current identifiers with verified release changes',
    start,
    version: last.version,
    block: snapshot.block,
    warn: snapshot.warn,
    changes,
  })
}
