import { expect, test } from '@jest/globals'
import type { DisplayReference } from '../src/parts/DisplayReference/DisplayReference.ts'
import type { ReferencesState } from '../src/parts/ReferencesState/ReferencesState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as LocationType from '../src/parts/LocationType/LocationType.ts'
import { selectCurrent } from '../src/parts/SelectCurrent/SelectCurrent.ts'

test('selectCurrent returns the same state when nothing is focused', async () => {
  const state: ReferencesState = { ...createDefaultState(), focusedIndex: -1 }
  expect(await selectCurrent(state)).toBe(state)
})

test('selectCurrent toggles the focused file group', async () => {
  const displayReference: DisplayReference = {
    depth: 1,
    endOffset: 0,
    icon: '',
    index: 0,
    lineText: '',
    name: 'test.ts',
    posInSet: 1,
    setSize: 1,
    startOffset: 0,
    type: LocationType.Expanded,
    uri: 'file:///test.ts',
  }
  const state: ReferencesState = {
    ...createDefaultState(),
    displayReferences: [displayReference],
    focusedIndex: 0,
    references: [{ endColumnIndex: 1, lineText: 'x', startColumnIndex: 0, uri: 'file:///test.ts' }],
  }
  const result = await selectCurrent(state)
  expect(result.focusedIndex).toBe(0)
  expect(result.collapsedUris).toStrictEqual(['file:///test.ts'])
  expect(result.displayReferences.map((item) => item.type)).toStrictEqual([LocationType.Collapsed])
})
