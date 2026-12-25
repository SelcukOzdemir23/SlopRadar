import { expect, it } from 'vitest'
import { parseChannel, lookup } from '../src/explorer/lookup.ts'

const id = 'UC' + 'aB'.repeat(11)
it('keeps case-sensitive IDs', () => {
  for (const input of [id, 'youtube.com/channel/' + id + '/videos'])
    expect(parseChannel(input)).toEqual({ kind: 'ids', value: id })
})
it('normalizes handles once', () => {
  for (const input of [
    ' @Écho ',
    'https://m.youtube.com/@E%CC%81CHO/shorts?x=1',
    'www.youtube.com/@%C3%89cho',
  ])
    expect(parseChannel(input)).toEqual({ kind: 'handles', value: 'écho' })
})
it.each([
  '',
  '@',
  '@bad%ZZ',
  '@a/b',
  '@%2F',
  '@x y',
  'https://youtube.com.evil/@x',
  'youtube.com/watch?v=test',
  'youtu.be/test',
  'youtube.com/channel/UCbad',
  'youtube.com/@a/unknown',
  '@' + 'a'.repeat(65),
])('rejects %s', (input) => expect(parseChannel(input)).toBeNull())
const empty = { handles: [], ids: [] }
const ops = (add: string[], remove: string[]) => ({
  handles: { add, remove },
  ids: { add: [], remove: [] },
})
const data = {
  version: 4,
  start: 1,
  block: empty,
  warn: empty,
  changes: [
    { to: 4, block: ops([], ['test']), warn: ops([], []) },
    { to: 3, block: ops(['test'], []), warn: ops([], ['test']) },
    { to: 2, block: ops([], []), warn: ops(['test'], []) },
  ],
}
it('shows moves and removals once and rejects prefixes', () => {
  expect(lookup(data, parseChannel('@test')!)).toEqual({
    status: 'absent',
    events: [
      [4, 'absent'],
      [3, 'block'],
      [2, 'warn'],
    ],
  })
  expect(lookup(data, parseChannel('@te')!).events).toEqual([])
})
it('distinguishes existing coverage from known additions', () => {
  expect(
    lookup({ ...data, block: { ...empty, handles: ['other'] } }, parseChannel('@other')!).events,
  ).toEqual([[1, 'block']])
})
