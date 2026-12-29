import { test, expect } from '@jest/globals'
import type { ReferencesState } from '../src/parts/ReferencesState/ReferencesState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as GetDisplayReferences from '../src/parts/GetDisplayReferences/GetDisplayReferences.ts'
import * as LocationType from '../src/parts/LocationType/LocationType.ts'
import { selectIndexExpanded } from '../src/parts/SelectIndexExpanded/SelectIndexExpanded.ts'

const references = [
  { endColumnIndex: 4, lineText: 'first', startColumnIndex: 0, uri: 'file:///a.ts' },
  { endColumnIndex: 4, lineText: 'second', startColumnIndex: 0, uri: 'file:///b.ts' },
]

test('selectIndexExpanded collapses the file row and hides its leaves', () => {
  const state: ReferencesState = {
    ...createDefaultState(),
    displayReferences: [
      {
        depth: 1,
        endOffset: 0,
        icon: 'icon-a',
        index: 0,
        lineText: '',
        name: 'a.ts',
        posInSet: 1,
        setSize: 1,
        startOffset: 0,
        type: LocationType.Expanded,
        uri: 'file:///a.ts',
      },
    ],
    focusedIndex: -1,
    references,
  }

  const result = selectIndexExpanded(state, 0)

  expect(result.focusedIndex).toBe(0)
  expect(result.collapsedUris).toStrictEqual(['file:///a.ts'])
  expect(result.displayReferences).toMatchObject([
    { icon: 'icon-a', index: 0, name: 'a.ts', type: LocationType.Collapsed, uri: 'file:///a.ts' },
    { index: 1, name: 'b.ts', type: LocationType.Expanded, uri: 'file:///b.ts' },
    { index: 2, lineText: 'second', type: LocationType.Leaf },
  ])
})

test('selectIndexExpanded does not duplicate an already collapsed uri', () => {
  const state: ReferencesState = {
    ...createDefaultState(),
    collapsedUris: ['file:///a.ts'],
    displayReferences: GetDisplayReferences.getDisplayReferences(references, ['', ''], ['file:///a.ts']),
    references,
  }

  const result = selectIndexExpanded(state, 0)

  expect(result.collapsedUris).toStrictEqual(['file:///a.ts'])
})

test('selectIndexExpanded preserves other state properties', () => {
  const state: ReferencesState = {
    ...createDefaultState(),
    displayReferences: GetDisplayReferences.getDisplayReferences(references, ['', ''], []),
    focusedIndex: -1,
    message: 'message',
    references,
  }

  const result = selectIndexExpanded(state, 0)
  const { id, references: stateReferences } = state

  expect(result.message).toBe('message')
  expect(result.references).toBe(stateReferences)
  expect(result.id).toBe(id)
})
