import { test, expect, jest } from '@jest/globals'
import type { DisplayReference } from '../src/parts/DisplayReference/DisplayReference.ts'
import type { ReferencesState } from '../src/parts/ReferencesState/ReferencesState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as GetDisplayReferences from '../src/parts/GetDisplayReferences/GetDisplayReferences.ts'
import * as RendererWorker from '../src/parts/RendererWorker/RendererWorker.ts'
import { selectIndexLead } from '../src/parts/SelectIndexLead/SelectIndexLead.ts'
import { createTestRpc } from './CreateTestRpc.ts'

test('selectIndexLead should update focusedIndex', async () => {
  const mockRpc = createTestRpc({
    invoke: (method: string) => {
      if (method === 'FileSystem.readDirWithFileTypes') {
        return []
      }
      return undefined
    },
  })
  RendererWorker.set(mockRpc)

  const state: ReferencesState = createDefaultState()
  const fileRow: DisplayReference = {
    depth: 1,
    endOffset: 0,
    icon: 'file',
    index: 0,
    lineText: '',
    name: 'test.ts',
    posInSet: 1,
    setSize: 1,
    startOffset: 0,
    type: 2,
    uri: 'file:///test.ts',
  }
  const leafRow: DisplayReference = {
    depth: 2,
    endOffset: 4,
    icon: '',
    index: 1,
    lineText: 'test',
    name: '',
    posInSet: 1,
    setSize: 1,
    startOffset: 0,
    type: 1,
    uri: '',
  }

  const newState: ReferencesState = {
    ...state,
    displayReferences: [fileRow, leafRow],
    references: [{ uri: 'file:///test.ts' }],
  }

  const result = await selectIndexLead(newState, 1)
  expect(result.focusedIndex).toBe(1)
  expect(result.displayReferences).toBe(newState.displayReferences)
})

test('selectIndexLead should preserve other state properties', async () => {
  const mockRpc = createTestRpc({
    invoke: (method: string) => {
      if (method === 'FileSystem.readDirWithFileTypes') {
        return []
      }
      return undefined
    },
  })
  RendererWorker.set(mockRpc)

  const state: ReferencesState = createDefaultState()
  const fileRow: DisplayReference = {
    depth: 1,
    endOffset: 0,
    icon: 'file',
    index: 0,
    lineText: '',
    name: 'test.ts',
    posInSet: 1,
    setSize: 1,
    startOffset: 0,
    type: 2,
    uri: 'file:///test.ts',
  }
  const leafRow: DisplayReference = {
    depth: 2,
    endOffset: 4,
    icon: '',
    index: 1,
    lineText: 'test',
    name: '',
    posInSet: 1,
    setSize: 1,
    startOffset: 0,
    type: 1,
    uri: '',
  }

  const newState: ReferencesState = {
    ...state,
    displayReferences: [fileRow, leafRow],
    focusedIndex: -1,
    references: [{ uri: 'file:///test.ts' }],
  }

  const result = await selectIndexLead(newState, 1)
  expect(result.focusedIndex).toBe(1)
  expect(result.message).toBe(newState.message)
  expect(result.references).toBe(newState.references)
  expect(result.id).toBe(newState.id)
})

test('selectIndexLead ignores a leaf without a corresponding reference', async () => {
  const state = createDefaultState()
  const displayReference: DisplayReference = {
    depth: 2,
    endOffset: undefined,
    icon: '',
    index: 0,
    lineText: '',
    name: '',
    posInSet: 1,
    setSize: 1,
    startOffset: undefined,
    type: 1,
    uri: '',
  }
  const newState: ReferencesState = { ...state, displayReferences: [displayReference] }

  const result = await selectIndexLead(newState, 0)

  expect(result).toBe(newState)
})

test('selectIndexLead opens and selects the reference in its originating application', async () => {
  const invoke = jest.fn()
  const mockRpc = createTestRpc({
    invoke: (method: string, ...args: readonly unknown[]) => {
      invoke(method, ...args)
      return undefined
    },
  })
  RendererWorker.set(mockRpc)

  const state: ReferencesState = createDefaultState()
  const newState: ReferencesState = {
    ...state,
    applicationId: 'preview',
    displayReferences: [
      {
        depth: 1,
        endOffset: 0,
        icon: '',
        index: 0,
        lineText: '',
        name: 'example.txt',
        posInSet: 1,
        setSize: 1,
        startOffset: 0,
        type: 2,
        uri: 'memfs:///preview/example.txt',
      },
      {
        depth: 2,
        endOffset: 11,
        icon: '',
        index: 1,
        lineText: 'let color = blue',
        name: '',
        posInSet: 1,
        setSize: 1,
        startOffset: 4,
        type: 1,
        uri: '',
      },
    ],
    references: [
      {
        endColumnIndex: 9,
        endRowIndex: 0,
        startColumnIndex: 4,
        startRowIndex: 0,
        uri: 'memfs:///preview/example.txt',
      },
    ],
  }

  const result = await selectIndexLead(newState, 1)

  expect(result.focusedIndex).toBe(1)
  expect(invoke.mock.calls).toStrictEqual([
    ['Application.execute', 'preview', 'Main.openUri', 'memfs:///preview/example.txt', true, undefined],
    ['Application.execute', 'preview', 'GetActiveEditor.setSelections', [0, 4, 0, 9]],
  ])
})

test('selectIndexLead opens the right reference after an earlier file is collapsed', async () => {
  const invoke = jest.fn()
  RendererWorker.set(
    createTestRpc({
      invoke: (method: string, ...args: readonly unknown[]) => {
        invoke(method, ...args)
        return undefined
      },
    }),
  )
  const references = [
    { endColumnIndex: 1, endRowIndex: 0, lineText: 'a1', startColumnIndex: 0, startRowIndex: 0, uri: 'memfs:///preview/a.txt' },
    { endColumnIndex: 1, endRowIndex: 1, lineText: 'b1', startColumnIndex: 0, startRowIndex: 1, uri: 'memfs:///preview/b.txt' },
  ]
  const state: ReferencesState = {
    ...createDefaultState(),
    applicationId: 'preview',
    collapsedUris: ['memfs:///preview/a.txt'],
    displayReferences: GetDisplayReferences.getDisplayReferences(references, ['', ''], ['memfs:///preview/a.txt']),
    references,
  }

  await selectIndexLead(state, 2)

  expect(invoke.mock.calls).toStrictEqual([
    ['Application.execute', 'preview', 'Main.openUri', 'memfs:///preview/b.txt', true, undefined],
    ['Application.execute', 'preview', 'GetActiveEditor.setSelections', [1, 0, 1, 1]],
  ])
})

test('selectIndexLead maps a second non-contiguous reference of one file to that reference', async () => {
  const invoke = jest.fn()
  RendererWorker.set(
    createTestRpc({
      invoke: (method: string, ...args: readonly unknown[]) => {
        invoke(method, ...args)
        return undefined
      },
    }),
  )
  const references = [
    { endColumnIndex: 1, endRowIndex: 0, lineText: 'a1', startColumnIndex: 0, startRowIndex: 0, uri: 'memfs:///preview/a.txt' },
    { endColumnIndex: 1, endRowIndex: 1, lineText: 'b1', startColumnIndex: 0, startRowIndex: 1, uri: 'memfs:///preview/b.txt' },
    { endColumnIndex: 2, endRowIndex: 2, lineText: 'a2', startColumnIndex: 1, startRowIndex: 2, uri: 'memfs:///preview/a.txt' },
  ]
  const state: ReferencesState = {
    ...createDefaultState(),
    applicationId: 'preview',
    displayReferences: GetDisplayReferences.getDisplayReferences(references, ['', '', ''], []),
    references,
  }

  // rows: a header (0), a1 (1), a2 (2), b header (3), b1 (4)
  await selectIndexLead(state, 2)

  expect(invoke.mock.calls).toStrictEqual([
    ['Application.execute', 'preview', 'Main.openUri', 'memfs:///preview/a.txt', true, undefined],
    ['Application.execute', 'preview', 'GetActiveEditor.setSelections', [2, 1, 2, 2]],
  ])
})

test('selectIndexLead ignores a leaf with no reference in its group', async () => {
  const state: ReferencesState = {
    ...createDefaultState(),
    displayReferences: [fileRowFor('file:///missing.ts'), { ...leafRowFor(), index: 1 }],
    references: [{ uri: 'file:///other.ts' }],
  }

  expect(await selectIndexLead(state, 1)).toBe(state)
})

test('selectIndexLead ignores a leaf that has no file row before it', async () => {
  const state: ReferencesState = { ...createDefaultState(), displayReferences: [leafRowFor()], references: [] }

  expect(await selectIndexLead(state, 0)).toBe(state)
})

const fileRowFor = (uri: string): DisplayReference => ({
  depth: 1,
  endOffset: 0,
  icon: '',
  index: 0,
  lineText: '',
  name: 'missing.ts',
  posInSet: 1,
  setSize: 1,
  startOffset: 0,
  type: 2,
  uri,
})

const leafRowFor = (): DisplayReference => ({
  depth: 2,
  endOffset: 1,
  icon: '',
  index: 0,
  lineText: 'x',
  name: '',
  posInSet: 1,
  setSize: 1,
  startOffset: 0,
  type: 1,
  uri: '',
})
