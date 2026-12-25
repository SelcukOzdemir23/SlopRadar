import { readFileSync } from 'node:fs'
import { flowKey, verifyManifest, verifySnapshot } from '../data/verify.ts'
import { keys, parseHistory } from './model.ts'

const read = (name: string) => JSON.parse(readFileSync('.cache/archive/' + name + '.json', 'utf8'))
const latest = read('latest')
const { manifest } = verifyManifest(latest.envelope, flowKey)
export const snapshot = verifySnapshot(Buffer.from(latest.snapshotBase64, 'base64'), manifest)
export const rows = parseHistory(read('history'))
export const last = rows[rows.length - 1]
if (
  last.version !== manifest.version ||
  last.generatedAt !== manifest.generated_at ||
  keys.some((key) => last.counts[key] !== manifest.counts[key])
)
  throw Error('Archive mismatch')
export const source = manifest.source
