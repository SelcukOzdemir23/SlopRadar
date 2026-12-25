import { expect, it } from 'vitest'
import { compare, downloadText } from '../src/compare/model.ts'

const group = (add: string[], remove: string[]) => ({
  handles: { add, remove },
  ids: { add: [], remove: [] },
})
const data = {
  start: 1,
  version: 3,
  changes: [
    { to: 3, block: group(['b', 'e'], ['a', 'd']), warn: group(['d'], ['b']) },
    { to: 2, block: group(['a'], ['c']), warn: group([], []) },
  ],
}
it('collapses round trips and treats transfers as one change', () => {
  const result = compare(data, 1, 3, 'handles')
  expect(result).toEqual([
    { value: 'b', before: 'warn', after: 'block', type: 'moved' },
    { value: 'c', before: 'block', after: 'absent', type: 'removed' },
    { value: 'd', before: 'block', after: 'warn', type: 'moved' },
    { value: 'e', before: 'absent', after: 'block', type: 'added' },
  ])
  expect(compare(data, 1, 2, 'handles')).toHaveLength(2)
  expect(compare(data, 1, 3, 'ids')).toEqual([])
})
it('rejects gaps and invalid bounds', () => {
  for (const [a, b] of [
    [0, 3],
    [3, 2],
    [2, 2],
    [2, 4],
  ])
    expect(() => compare(data, a, b, 'ids')).toThrow()
  expect(() => compare({ ...data, changes: data.changes.slice(1) }, 1, 3, 'handles')).toThrow()
})
it('preserves metadata and escapes CSV cells', () => {
  const rows = compare(data, 1, 2, 'handles')
  rows[0].value = '="test"'
  const csv = downloadText('csv', rows, 1, 2, 'handles')
  expect(csv).toContain('CC BY-NC')
  expect(csv).toContain(`"'=""test"""`)
  expect(JSON.parse(downloadText('json', rows, 1, 2, 'handles')).changes).toEqual(rows)
})
