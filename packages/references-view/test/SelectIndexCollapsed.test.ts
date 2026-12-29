import { test, expect } from '@jest/globals'
import type { ReferencesState } from '../src/parts/ReferencesState/ReferencesState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as GetDisplayReferences from '../src/parts/GetDisplayReferences/GetDisplayReferences.ts'
import * as LocationType from '../src/parts/LocationType/LocationType.ts'
import { selectIndexCollapsed } from '../src/parts/SelectIndexCollapsed/SelectIndexCollapsed.ts'

const references = [
  { endColumnIndex: 4, lineText: 'first', startColumnIndex: 0, uri: 'file:///a.ts' },
  { endColumnIndex: 4, lineText: 'second', startColumnIndex: 0, uri: 'file:///b.ts' },
]

test('selectIndexCollapsed expands the file row and restores its leaves', () => {
  const state: ReferencesState = {
    ...createDefaultState(),
    collapsedUris: ['file:///a.ts'],
    displayReferences: [
      {
        depth: 1,
        endOffset: 0,
        icon: '',
        index: 0,
        lineText: '',
        name: 'a.ts',
        posInSet: 1,
        setSize: 1,
        startOffset: 0,
        type: LocationType.Collapsed,
        uri: 'file:///a.ts',
      },
    ],
    focusedIndex: -1,
    references,
  }

  const result = selectIndexCollapsed(state, 0)

  expect(result.focusedIndex).toBe(0)
  expect(result.collapsedUris).toStrictEqual([])
  expect(result.displayReferences.map((item) => item.type)).toStrictEqual([
    LocationType.Expanded,
    LocationType.Leaf,
    LocationType.Expanded,
    LocationType.Leaf,
  ])
})

test('selectIndexCollapsed keeps other collapsed files collapsed', () => {
  const state: ReferencesState = {
    ...createDefaultState(),
    collapsedUris: ['file:///a.ts', 'file:///b.ts'],
    displayReferences: GetDisplayReferences.getDisplayReferences(references, ['', ''], ['file:///a.ts', 'file:///b.ts']),
    references,
  }

  const result = selectIndexCollapsed(state, 0)

  expect(result.collapsedUris).toStrictEqual(['file:///b.ts'])
  expect(result.displayReferences.map((item) => item.type)).toStrictEqual([LocationType.Expanded, LocationType.Leaf, LocationType.Collapsed])
})
