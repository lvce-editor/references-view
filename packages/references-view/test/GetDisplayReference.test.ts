import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as GetDisplayReference from '../src/parts/GetDisplayReference/GetDisplayReference.ts'
import * as GetDisplayReferences from '../src/parts/GetDisplayReferences/GetDisplayReferences.ts'
import * as ReferencesStates from '../src/parts/ReferencesStates/ReferencesStates.ts'

test('getDisplayReference returns the row at the index of the current state', () => {
  const references = [{ endColumnIndex: 1, lineText: 'a1', startColumnIndex: 0, uri: '/a.ts' }]
  const state = { ...createDefaultState(), displayReferences: GetDisplayReferences.getDisplayReferences(references, [''], []), references }
  ReferencesStates.set(7, state, state)

  expect(GetDisplayReference.getDisplayReference(7, 0)).toMatchObject({ type: 2, uri: '/a.ts' })
  expect(GetDisplayReference.getDisplayReference(7, 1)).toMatchObject({ lineText: 'a1', type: 1 })
  expect(GetDisplayReference.getDisplayReference(7, 2)).toBeUndefined()
  expect(GetDisplayReference.getDisplayReference(7, -1)).toBeUndefined()
})
