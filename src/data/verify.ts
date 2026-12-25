import { createHash, createPublicKey, verify } from 'node:crypto'
import { z } from 'zod'

// Pinned from https://ailist.flow-tube.org/ — rotate only after independent review.
export const flowKey = {
  id: '2026-11',
  publicKey: createPublicKey({ format: 'jwk', key: {
    kty: 'OKP', crv: 'Ed25519',
    x: Buffer.from('xak9y4JaDG+UjKfl7cDwiaJs+7FjrOM+urMW1YfSuc0=', 'base64').toString('base64url'),
  } }),
}

const envelopeSchema = z.object({ key_id: z.string(), payload: z.base64(), sig: z.base64() })
const header = { list: z.literal('aislist'), schema: z.literal(1), version: z.int().positive() }
const count = z.int().nonnegative()
const digest = z.object({ path: z.string(), bytes: z.int().positive(), sha256: z.string().regex(/^[a-f0-9]{64}$/) })
const manifestSchema = z.object({
  ...header, generated_at: z.iso.datetime(),
  snapshot: digest,
  deltas: z.array(digest.extend({ to: z.int().min(2) })).default([]),
  counts: z.object({ block_handles: count, block_ids: count, warn_handles: count, warn_ids: count }),
  source: z.object({
    name: z.literal('AiSList'), commit: z.string().regex(/^[a-f0-9]{40}$/),
    homepage: z.literal('https://aisloplist.com'), repo: z.literal('https://github.com/Override92/AiSList'),
    license: z.literal('CC BY-NC 4.0'),
  }),
})
const group = z.object({
  handles: z.array(z.string().regex(/^[^\s/%?#@]{1,64}$/u)),
  ids: z.array(z.string().regex(/^UC[A-Za-z0-9_-]{22}$/)),
})
const snapshotSchema = z.object({ ...header, block: group, warn: group })
const decoder = new TextDecoder('utf-8', { fatal: true })

export function verifyManifest(input: unknown, key: typeof flowKey) {
  const envelope = envelopeSchema.parse(input)
  if (envelope.key_id !== key.id) throw Error('unknown key')
  const raw = Buffer.from(envelope.payload, 'base64')
  if (!verify(null, raw, key.publicKey, Buffer.from(envelope.sig, 'base64'))) throw Error('invalid signature')
  const manifest = manifestSchema.parse(JSON.parse(decoder.decode(raw)))
  if (manifest.snapshot.path !== 'snapshot/' + manifest.version + '.json') throw Error('invalid snapshot path')
  return { envelope, manifest }
}

export function verifyFile(bytes: Buffer, expected: z.infer<typeof digest>) {
  if (bytes.length !== expected.bytes) throw Error('size mismatch')
  if (createHash('sha256').update(bytes).digest('hex') !== expected.sha256) throw Error('hash mismatch')
}

export function verifySnapshot(bytes: Buffer, manifest: z.infer<typeof manifestSchema>) {
  verifyFile(bytes, manifest.snapshot)
  const data = snapshotSchema.parse(JSON.parse(decoder.decode(bytes)))
  if (data.version !== manifest.version) throw Error('version mismatch')
  for (const kind of ['handles', 'ids'] as const) {
    const seen = new Set<string>()
    for (const category of ['block', 'warn'] as const) {
      const values = data[category][kind]
      if (values.length !== manifest.counts[`${category}_${kind}`]) throw Error('count mismatch')
      for (const value of values) {
        if (seen.has(value)) throw Error('duplicate ' + kind)
        seen.add(value)
      }
    }
  }
  return data
}

export const identifiers = { handles: group.shape.handles, ids: group.shape.ids }
