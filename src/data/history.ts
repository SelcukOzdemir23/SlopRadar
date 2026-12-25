import { z } from 'zod'
import { identifiers, type verifySnapshot, type verifyManifest } from './verify.ts'

const operations = (values: typeof identifiers.handles) => z.object({ add: values, remove: values })
const changes = z.object({ handles: operations(identifiers.handles), ids: operations(identifiers.ids) })
const transition = z.object({
  schema: z.literal(1), list: z.literal('aislist'), from: z.int(), to: z.int(),
  block: changes, warn: changes,
})

type Manifest = ReturnType<typeof verifyManifest>['manifest']
type Counts = Manifest['counts']
type Change = { added: number, removed: number, net: number }
export type Row = {
  version: number
  generatedAt: string | null
  counts: Counts
  changes: Record<keyof Counts, Change> | null
  gapAfterVersion: number | null
}

export function members(data: ReturnType<typeof verifySnapshot>) {
  return {
    block_handles: new Set(data.block.handles), block_ids: new Set(data.block.ids),
    warn_handles: new Set(data.warn.handles), warn_ids: new Set(data.warn.ids),
  }
}

function undo(set: Set<string>, { add, remove }: {add: string[], remove: string[]}) {
  const additions = new Set(add)
  for (const value of add) {
    if (!set.delete(value)) throw Error('invalid addition')
  }
  for (const value of remove) {
    if (set.has(value) || additions.has(value)) throw Error('invalid removal')
    set.add(value)
  }
  return { added: add.length, removed: remove.length, net: add.length - remove.length }
}

// Work backwards from a verified snapshot. Check disjointness after both sides
// have been restored so a valid warning-to-block transfer remains possible.
export function reverse(sets: ReturnType<typeof members>, bytes: Buffer, to: number) {
  const diff = transition.parse(JSON.parse(new TextDecoder('utf8', { fatal: true }).decode(bytes)))
  if (diff.to !== to || diff.from !== to - 1) throw Error('nonconsecutive delta')
  const changes = {
    block_handles: undo(sets.block_handles, diff.block.handles),
    block_ids: undo(sets.block_ids, diff.block.ids),
    warn_handles: undo(sets.warn_handles, diff.warn.handles),
    warn_ids: undo(sets.warn_ids, diff.warn.ids),
  }
  if (!sets.block_handles.isDisjointFrom(sets.warn_handles) ||
      !sets.block_ids.isDisjointFrom(sets.warn_ids)) throw Error('overlapping groups')
  return changes
}

export async function derive(
  manifest: Manifest, sets: ReturnType<typeof members>,
  prior: { version: number, sets: ReturnType<typeof members> } | undefined,
  load: (entry: Manifest['deltas'][number]) => Promise<Buffer>,
) {
  const files = new Map(manifest.deltas.map(entry => [entry.to, entry]))
  if (files.size !== manifest.deltas.length) throw Error('duplicate delta')
  const rows: Row[] = []
  let version = manifest.version
  while (version > (prior?.version ?? 0)) {
    const counts = {
      block_handles: sets.block_handles.size, block_ids: sets.block_ids.size,
      warn_handles: sets.warn_handles.size, warn_ids: sets.warn_ids.size,
    }
    const entry = files.get(version)
    const row: Row = {
      version, counts, generatedAt: version === manifest.version ? manifest.generated_at : null,
      gapAfterVersion: null, changes: null,
    }
    rows.push(row)
    if (!entry) {
      row.gapAfterVersion = prior?.version ?? null
      break
    }
    if (entry.path !== 'delta/' + version + '.json') throw Error('invalid delta path')
    row.changes = reverse(sets, await load(entry), version)
    version--
  }
  if (prior && version === prior.version) {
    for (const name of Object.keys(sets) as (keyof Counts)[]) {
      const previous = prior.sets[name]
      if (sets[name].size !== previous.size || !sets[name].isSubsetOf(previous)) {
        throw Error('history conflicts with earlier snapshot')
      }
    }
  }
  return rows.reverse()
}
