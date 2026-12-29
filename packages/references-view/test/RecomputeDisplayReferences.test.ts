import { expect, test } from '@jest/globals'
import type { ReferencesState } from '../src/parts/ReferencesState/ReferencesState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as GetDisplayReferences from '../src/parts/GetDisplayReferences/GetDisplayReferences.ts'
import * as LocationType from '../src/parts/LocationType/LocationType.ts'
import { recomputeDisplayReferences } from '../src/parts/RecomputeDisplayReferences/RecomputeDisplayReferences.ts'

test('recomputeDisplayReferences keeps the icon of each file', () => {
  const references = [
    { endColumnIndex: 1, lineText: 'a1', startColumnIndex: 0, uri: '/a.ts' },
    { endColumnIndex: 1, lineText: 'b1', startColumnIndex: 0, uri: '/b.ts' },
  ]
  const state: ReferencesState = {
    ...createDefaultState(),
    displayReferences: GetDisplayReferences.getDisplayReferences(references, ['icon-a', 'icon-b'], []),
    references,
  }

  const result = recomputeDisplayReferences(state, ['/b.ts'])

  expect(result.map((item) => [item.uri, item.icon, item.type])).toStrictEqual([
    ['/a.ts', 'icon-a', LocationType.Expanded],
    ['', '', LocationType.Leaf],
    ['/b.ts', 'icon-b', LocationType.Collapsed],
  ])
})

test('recomputeDisplayReferences uses an empty icon for a file that had no row yet', () => {
  const references = [{ endColumnIndex: 1, lineText: 'a1', startColumnIndex: 0, uri: '/a.ts' }]
  const state: ReferencesState = { ...createDefaultState(), displayReferences: [], references }

  expect(recomputeDisplayReferences(state, [])[0]).toMatchObject({ icon: '', uri: '/a.ts' })
})
