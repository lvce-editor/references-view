import { beforeEach, expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as Diff2 from '../src/parts/Diff2/Diff2.ts'
import * as DiffType from '../src/parts/DiffType/DiffType.ts'
import * as ReferencesStates from '../src/parts/ReferencesStates/ReferencesStates.ts'

beforeEach(() => {
  ReferencesStates.clear()
})

test('diff2 returns empty array when states are equal', () => {
  const uid = 1
  const state = createDefaultState()
  ReferencesStates.set(uid, state, state)
  const result: readonly unknown[] = Diff2.diff2(uid)
  expect(result).toStrictEqual([])
})

test('diff2 returns diff type when states are different', () => {
  const uid = 2
  const oldState = createDefaultState(uid)
  const newState = {
    ...oldState,
    references: [{ lineText: 'test', uri: 'file:///test.ts' }],
  }
  ReferencesStates.set(uid, oldState, newState)

  const result: readonly unknown[] = Diff2.diff2(uid)

  expect(result).toStrictEqual([DiffType.RenderIncremental])
})

test('diff2 uses states from ReferencesStates', () => {
  const uid = 3
  const oldState = createDefaultState(uid)
  const newState = {
    ...oldState,
    message: 'Different message',
    references: [{ lineText: 'test', uri: 'file:///test.ts' }],
  }
  ReferencesStates.set(uid, oldState, newState)

  const result: readonly unknown[] = Diff2.diff2(uid)

  expect(result).toStrictEqual([DiffType.RenderIncremental])
})

test('diff2 updates the toolbar when only editor availability changes', () => {
  const uid = 4
  const oldState = createDefaultState(uid)
  const newState = { ...oldState, editorFound: true }
  ReferencesStates.set(uid, oldState, newState)

  expect(Diff2.diff2(uid)).toStrictEqual([DiffType.RenderIncremental])
})
