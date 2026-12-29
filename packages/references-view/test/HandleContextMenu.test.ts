import { expect, test } from '@jest/globals'
import type { ReferencesState } from '../src/parts/ReferencesState/ReferencesState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleContextMenu } from '../src/parts/HandleContextMenu/HandleContextMenu.ts'

const createState = (): ReferencesState => {
  return {
    ...createDefaultState(),
    displayReferences: [
      { depth: 1, endOffset: 0, icon: '', index: 0, lineText: '', name: 'a.ts', posInSet: 1, setSize: 1, startOffset: 0, type: 2, uri: '/a.ts' },
      { depth: 2, endOffset: 1, icon: '', index: 1, lineText: 'a1', name: '', posInSet: 1, setSize: 1, startOffset: 0, type: 1, uri: '' },
    ],
  }
}

test('handleContextMenu focuses the row that was right clicked', () => {
  expect(handleContextMenu(createState(), '1').focusedIndex).toBe(1)
})

test('handleContextMenu ignores a missing or out of range row', () => {
  const state = createState()

  expect(handleContextMenu(state, '')).toBe(state)
  expect(handleContextMenu(state, '5')).toBe(state)
  expect(handleContextMenu(state, '-1')).toBe(state)
})
