import { test, expect } from '@jest/globals'
import type { ReferencesState } from '../src/parts/ReferencesState/ReferencesState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as GetDisplayReferences from '../src/parts/GetDisplayReferences/GetDisplayReferences.ts'
import * as LocationType from '../src/parts/LocationType/LocationType.ts'
import * as RendererWorker from '../src/parts/RendererWorker/RendererWorker.ts'
import { selectIndex } from '../src/parts/SelectIndex/SelectIndex.ts'
import { createTestRpc } from './CreateTestRpc.ts'

const references = [
  { endColumnIndex: 4, lineText: 'first', startColumnIndex: 0, uri: 'file:///a.ts' },
  { endColumnIndex: 4, lineText: 'second', startColumnIndex: 0, uri: 'file:///b.ts' },
]

const createState = (collapsedUris: readonly string[] = []): ReferencesState => {
  return {
    ...createDefaultState(),
    collapsedUris,
    displayReferences: GetDisplayReferences.getDisplayReferences(references, ['', ''], collapsedUris),
    references,
  }
}

test('selectIndex should return same state when index is out of bounds', async () => {
  const state: ReferencesState = createDefaultState()
  const result = await selectIndex(state, -1)
  expect(result).toBe(state)

  const result2 = await selectIndex(state, 10)
  expect(result2).toBe(state)
})

test('selectIndex opens the reference for a Leaf type', async () => {
  RendererWorker.set(
    createTestRpc({
      invoke: () => undefined,
    }),
  )
  const state = createState()

  const result = await selectIndex(state, 1)

  expect(result.focusedIndex).toBe(1)
  expect(result.collapsedUris).toStrictEqual([])
})

test('selectIndex collapses an Expanded file row', async () => {
  const state = createState()

  const result = await selectIndex(state, 0)

  expect(result.focusedIndex).toBe(0)
  expect(result.collapsedUris).toStrictEqual(['file:///a.ts'])
  expect(result.displayReferences[0].type).toBe(LocationType.Collapsed)
})

test('selectIndex expands a Collapsed file row', async () => {
  const state = createState(['file:///a.ts'])

  const result = await selectIndex(state, 0)

  expect(result.focusedIndex).toBe(0)
  expect(result.collapsedUris).toStrictEqual([])
  expect(result.displayReferences[0].type).toBe(LocationType.Expanded)
})

test('selectIndex should return same state for unknown type', async () => {
  const state: ReferencesState = {
    ...createDefaultState(),
    displayReferences: [
      {
        depth: 0,
        endOffset: undefined,
        icon: 'file',
        index: 0,
        lineText: 'test',
        name: 'test.ts',
        posInSet: 1,
        setSize: 1,
        startOffset: undefined,
        type: 999,
        uri: 'file:///test.ts',
      },
    ],
  }

  const result = await selectIndex(state, 0)
  expect(result).toBe(state)
})
