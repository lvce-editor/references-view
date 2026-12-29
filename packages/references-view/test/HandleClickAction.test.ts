import { expect, test } from '@jest/globals'
import type { ReferencesState } from '../src/parts/ReferencesState/ReferencesState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as GetDisplayReferences from '../src/parts/GetDisplayReferences/GetDisplayReferences.ts'
import { handleClickAction } from '../src/parts/HandleClickAction/HandleClickAction.ts'

const references = [
  { endColumnIndex: 1, lineText: 'a1', startColumnIndex: 0, uri: '/a.ts' },
  { endColumnIndex: 1, lineText: 'a2', startColumnIndex: 0, uri: '/a.ts' },
  { endColumnIndex: 1, lineText: 'b1', startColumnIndex: 0, uri: '/b.ts' },
]

const createState = (): ReferencesState => {
  return {
    ...createDefaultState(),
    displayReferences: GetDisplayReferences.getDisplayReferences(references, ['', '', ''], []),
    message: '3 results in 2 files',
    references,
  }
}

test('handleClickAction clear removes every reference', async () => {
  const result = await handleClickAction(createState(), 'clear')

  expect(result.references).toStrictEqual([])
  expect(result.displayReferences).toStrictEqual([])
  expect(result.message).toBe('No Results')
})

test('handleClickAction collapseAll leaves one collapsed row per file', async () => {
  const result = await handleClickAction(createState(), 'collapseAll')

  expect(result.collapsedUris).toStrictEqual(['/a.ts', '/b.ts'])
  expect(result.displayReferences.map((item) => item.uri)).toStrictEqual(['/a.ts', '/b.ts'])
  expect(result.displayReferences.every((item) => item.depth === 1)).toBe(true)
})

test('handleClickAction returns the same state for an unknown command', async () => {
  const state = createState()

  expect(await handleClickAction(state, 'unknown')).toBe(state)
})
