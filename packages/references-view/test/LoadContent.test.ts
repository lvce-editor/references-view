import { test, expect } from '@jest/globals'
import type { ReferencesState } from '../src/parts/ReferencesState/ReferencesState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as EditorWorker from '../src/parts/EditorWorker/EditorWorker.ts'
import * as ExtensionManagementWorker from '../src/parts/ExtensionManagementWorker/ExtensionManagementWorker.ts'
import * as LoadContent from '../src/parts/LoadContent/LoadContent.ts'
import * as RendererWorker from '../src/parts/RendererWorker/RendererWorker.ts'
import { createTestRpc } from './CreateTestRpc.ts'

test('loadContent - loads references and updates state', async () => {
  const mockReferences: readonly {
    readonly uri: string
    readonly range: {
      readonly start: { readonly line: number; readonly character: number }
      readonly end: { readonly line: number; readonly character: number }
    }
  }[] = [
    { range: { end: { character: 10, line: 1 }, start: { character: 0, line: 1 } }, uri: 'file:///test1.ts' },
    { range: { end: { character: 15, line: 5 }, start: { character: 0, line: 5 } }, uri: 'file:///test2.ts' },
  ]

  const mockRpc = createTestRpc({
    invoke: (method: string, kind: string) => {
      if (method === 'Extensions.activateByEvent') {
        return { error: undefined, hasActivatedExtensions: true }
      }
      if (method === 'Extensions.executeLanguageProvider') {
        if (kind === 'definition') return { found: false }
        return { found: true, result: mockReferences }
      }
      if (method === 'GetActiveEditor.getActiveEditorId') {
        return 1
      }
      if (method === 'Editor.getOffsetAtCursor') {
        return 0
      }
      if (method === 'FileSystem.readFile') {
        return ''
      }
      if (method === 'IconTheme.getIcons') {
        return []
      }
      if (method === 'Editor.getUri') {
        return ''
      }
      if (method === 'Editor.getLanguageId') {
        return 'test'
      }
      if (method === 'Editor.getText') {
        return 'const value = 1'
      }
      if (method === 'Editor.getPositionAtCursor') {
        return {
          columnIndex: 0,
          rowIndex: 0,
        }
      }
      throw new Error(`unexpected method ${method}`)
    },
  })
  RendererWorker.set(mockRpc)
  ExtensionManagementWorker.set(mockRpc)
  EditorWorker.set(mockRpc)

  const initialState: ReferencesState = createDefaultState(1)
  const result: ReferencesState = await LoadContent.loadContent(initialState, {})

  expect(result.id).toBe(1)
  expect(result.references).toStrictEqual([
    {
      lineText: '',
      range: {
        end: {
          character: 10,
          line: 1,
        },
        start: {
          character: 0,
          line: 1,
        },
      },
      uri: 'file:///test1.ts',
    },
    {
      lineText: '',
      range: {
        end: {
          character: 15,
          line: 5,
        },
        start: {
          character: 0,
          line: 5,
        },
      },
      uri: 'file:///test2.ts',
    },
  ])
  expect(Array.isArray(result.displayReferences)).toBe(true)
  expect(result.displayReferences.length).toBeGreaterThanOrEqual(mockReferences.length)
  expect(typeof result.message).toBe('string')
  expect(result.focusedIndex).toBe(-1)
})

test('loadContent - handles empty references', async () => {
  const mockRpc = createTestRpc({
    invoke: (method: string, kind: string) => {
      if (method === 'Extensions.activateByEvent') {
        return { error: undefined, hasActivatedExtensions: true }
      }
      if (method === 'Extensions.executeLanguageProvider') {
        if (kind === 'definition') return { found: false }
        return { found: true, result: [] }
      }
      if (method === 'GetActiveEditor.getActiveEditorId') {
        return 1
      }
      if (method === 'Editor.getOffsetAtCursor') {
        return 0
      }
      if (method === 'FileSystem.readFile') {
        return ''
      }
      if (method === 'IconTheme.getIcons') {
        return []
      }
      if (method === 'Editor.getUri') {
        return ''
      }
      if (method === 'Editor.getLanguageId') {
        return 'test'
      }
      if (method === 'Editor.getText') {
        return ''
      }
      if (method === 'Editor.getPositionAtCursor') {
        return {
          columnIndex: 0,
          rowIndex: 0,
        }
      }
      throw new Error(`unexpected method ${method}`)
    },
  })
  RendererWorker.set(mockRpc)
  ExtensionManagementWorker.set(mockRpc)
  EditorWorker.set(mockRpc)

  const initialState: ReferencesState = createDefaultState(2)
  const result: ReferencesState = await LoadContent.loadContent(initialState, {})

  expect(result.id).toBe(2)
  expect(result.references).toStrictEqual([])
  expect(Array.isArray(result.displayReferences)).toBe(true)
  expect(result.displayReferences.length).toBe(0)
  expect(result.message).toBe('No Results')
  expect(result.focusedIndex).toBe(-1)
})

test('loadContent - reports no implementations when none are provided', async () => {
  const mockRpc = createTestRpc({
    invoke: (method: string) => {
      if (method === 'IconTheme.getIcons') {
        return []
      }
      throw new Error(`unexpected method ${method}`)
    },
  })
  RendererWorker.set(mockRpc)

  const result = await LoadContent.loadContent(createDefaultState(20), {}, 'implementations', [])

  expect(result).toMatchObject({
    displayReferences: [],
    initial: false,
    message: 'No implementations found',
    references: [],
  })
})

test('loadContent - displays implementation provider results', async () => {
  const mockRpc = createTestRpc({
    invoke: (method: string) => {
      if (method === 'IconTheme.getIcons') {
        return ['typescript-icon']
      }
      throw new Error(`unexpected method ${method}`)
    },
  })
  RendererWorker.set(mockRpc)

  const implementations = [
    {
      endOffset: 0,
      lineText: 'class ExampleImplementation {}',
      startOffset: 0,
      uri: 'file:///example.ts',
    },
  ]
  const result = await LoadContent.loadContent(createDefaultState(21), {}, 'implementations', implementations)

  expect(result).toMatchObject({
    displayReferences: [
      { depth: 1, name: 'example.ts', uri: 'file:///example.ts' },
      { depth: 2, lineText: 'class ExampleImplementation {}' },
    ],
    initial: false,
    message: '1 result in 1 file',
    references: implementations,
  })
})

test('loadContent - explains when no reference provider is registered', async () => {
  const mockRpc = createTestRpc({
    invoke: (method: string) => {
      if (method === 'Extensions.activateByEvent') {
        return { error: undefined, hasActivatedExtensions: false }
      }
      if (method === 'Extensions.executeLanguageProvider') {
        return { found: false }
      }
      if (method === 'GetActiveEditor.getActiveEditorId') {
        return 1
      }
      if (method === 'Editor.getOffsetAtCursor') {
        return 0
      }
      if (method === 'IconTheme.getIcons') {
        return []
      }
      if (method === 'Editor.getUri') {
        return ''
      }
      if (method === 'Editor.getLanguageId') {
        return 'test'
      }
      if (method === 'Editor.getText') {
        return ''
      }
      if (method === 'Editor.getPositionAtCursor') {
        return {
          columnIndex: 0,
          rowIndex: 0,
        }
      }
      throw new Error(`unexpected method ${method}`)
    },
  })
  RendererWorker.set(mockRpc)
  ExtensionManagementWorker.set(mockRpc)
  EditorWorker.set(mockRpc)

  const result = await LoadContent.loadContent(createDefaultState(3), {})

  expect(result).toMatchObject({
    displayReferences: [],
    initial: false,
    message: 'No references provider found for test files',
    references: [],
  })
})

test('loadContent - explains a legacy no reference provider error', async () => {
  const mockRpc = createTestRpc({
    invoke: (method: string) => {
      if (method === 'Extensions.activateByEvent') {
        return {
          error: new Error('No reference provider found for test'),
          hasActivatedExtensions: false,
        }
      }
      if (method === 'GetActiveEditor.getActiveEditorId') {
        return 1
      }
      if (method === 'Editor.getOffsetAtCursor') {
        return 0
      }
      if (method === 'Editor.getUri') {
        return ''
      }
      if (method === 'Editor.getLanguageId') {
        return 'test'
      }
      if (method === 'Editor.getText') {
        return ''
      }
      if (method === 'Editor.getPositionAtCursor') {
        return {
          columnIndex: 0,
          rowIndex: 0,
        }
      }
      throw new Error(`unexpected method ${method}`)
    },
  })
  RendererWorker.set(mockRpc)
  ExtensionManagementWorker.set(mockRpc)
  EditorWorker.set(mockRpc)

  const result = await LoadContent.loadContent(createDefaultState(3), {})

  expect(result).toMatchObject({
    initial: false,
    message: 'No references provider found for test files',
  })
})

test('loadContent - preserves other provider errors', async () => {
  const mockRpc = createTestRpc({
    invoke: (method: string) => {
      if (method === 'Extensions.activateByEvent') {
        return {
          error: new Error('Failed to activate reference provider'),
          hasActivatedExtensions: false,
        }
      }
      if (method === 'GetActiveEditor.getActiveEditorId') {
        return 1
      }
      if (method === 'Editor.getOffsetAtCursor') {
        return 0
      }
      if (method === 'Editor.getUri') {
        return ''
      }
      if (method === 'Editor.getLanguageId') {
        return 'test'
      }
      if (method === 'Editor.getText') {
        return ''
      }
      if (method === 'Editor.getPositionAtCursor') {
        return {
          columnIndex: 0,
          rowIndex: 0,
        }
      }
      throw new Error(`unexpected method ${method}`)
    },
  })
  RendererWorker.set(mockRpc)
  ExtensionManagementWorker.set(mockRpc)
  EditorWorker.set(mockRpc)

  await expect(LoadContent.loadContent(createDefaultState(3), {})).rejects.toThrow('Failed to activate reference provider')
})

test('loadContent - preserves existing state properties', async () => {
  const mockReferences: readonly {
    readonly uri: string
    readonly range: {
      readonly start: { readonly line: number; readonly character: number }
      readonly end: { readonly line: number; readonly character: number }
    }
  }[] = [{ range: { end: { character: 5, line: 1 }, start: { character: 0, line: 1 } }, uri: 'file:///test.ts' }]

  const mockRpc = createTestRpc({
    invoke: (method: string, kind: string) => {
      if (method === 'Extensions.activateByEvent') {
        return { error: undefined, hasActivatedExtensions: true }
      }
      if (method === 'Extensions.executeLanguageProvider') {
        if (kind === 'definition') return { found: false }
        return { found: true, result: mockReferences }
      }
      if (method === 'GetActiveEditor.getActiveEditorId') {
        return 1
      }
      if (method === 'Editor.getOffsetAtCursor') {
        return 0
      }
      if (method === 'FileSystem.readFile') {
        return ''
      }
      if (method === 'IconTheme.getIcons') {
        return []
      }
      if (method === 'Editor.getUri') {
        return ''
      }
      if (method === 'Editor.getLanguageId') {
        return 'test'
      }
      if (method === 'Editor.getText') {
        return 'const value = 1'
      }
      if (method === 'Editor.getPositionAtCursor') {
        return {
          columnIndex: 0,
          rowIndex: 0,
        }
      }
      throw new Error(`unexpected method ${method}`)
    },
  })
  RendererWorker.set(mockRpc)
  ExtensionManagementWorker.set(mockRpc)
  EditorWorker.set(mockRpc)

  const initialState: ReferencesState = createDefaultState(3)
  const result: ReferencesState = await LoadContent.loadContent(initialState, {})

  expect(result.id).toBe(3)
  expect(result.focusedIndex).toBe(-1)
  expect(result.references).toStrictEqual([
    {
      lineText: '',
      range: {
        end: {
          character: 5,
          line: 1,
        },
        start: {
          character: 0,
          line: 1,
        },
      },
      uri: 'file:///test.ts',
    },
  ])
  expect(Array.isArray(result.displayReferences)).toBe(true)
  expect(result.displayReferences.length).toBeGreaterThanOrEqual(mockReferences.length)
  expect(typeof result.message).toBe('string')
})

test('loadContent - restores references for a saved file', async () => {
  const mockRpc = createTestRpc({
    invoke: (method: string, kind: string) => {
      if (method === 'Extensions.activateByEvent') {
        return { error: undefined, hasActivatedExtensions: true }
      }
      if (method === 'Extensions.executeLanguageProvider') {
        if (kind === 'definition') return { found: false }
        return { found: true, result: [] }
      }
      if (method === 'IconTheme.getIcons') {
        return []
      }
      if (method === 'FileSystem.readFile') {
        return 'const value = 1'
      }
      throw new Error(`unexpected method ${method}`)
    },
  })
  RendererWorker.set(mockRpc)
  ExtensionManagementWorker.set(mockRpc)

  const result = await LoadContent.loadContent(createDefaultState(4), {
    language: 'typescript',
    offset: 3,
    position: {
      columnIndex: 3,
      rowIndex: 0,
    },
    uri: 'file:///test.ts',
  })

  expect(result).toMatchObject({
    id: 4,
    languageId: 'typescript',
    message: 'No Results',
    offset: 3,
    references: [],
    uri: 'file:///test.ts',
  })
})

test('loadContent - names the language of a restored file without a reference provider', async () => {
  const mockRpc = createTestRpc({
    invoke: (method: string) => {
      if (method === 'Extensions.activateByEvent') {
        return { error: undefined, hasActivatedExtensions: false }
      }
      if (method === 'Extensions.executeLanguageProvider') {
        return { found: false }
      }
      if (method === 'IconTheme.getIcons') {
        return []
      }
      if (method === 'FileSystem.readFile') {
        return '{}'
      }
      throw new Error(`unexpected method ${method}`)
    },
  })
  RendererWorker.set(mockRpc)
  ExtensionManagementWorker.set(mockRpc)

  const result = await LoadContent.loadContent(createDefaultState(4), {
    focusedIndex: -1,
    languageId: 'json',
    message: '',
    offset: 0,
    uri: 'file:///settings.json',
  })

  expect(result).toMatchObject({
    languageId: 'json',
    message: 'No references provider found for json files',
    references: [],
    uri: 'file:///settings.json',
  })
})

test('loadContent - explains unsupported builtin views without reading or requesting references', async () => {
  const mockRpc = createTestRpc({
    invoke: (method: string) => {
      throw new Error(`unexpected method ${method}`)
    },
  })
  RendererWorker.set(mockRpc)
  ExtensionManagementWorker.set(mockRpc)

  const result = await LoadContent.loadContent(createDefaultState(5), {
    language: 'plaintext',
    offset: 0,
    position: {
      columnIndex: 0,
      rowIndex: 0,
    },
    uri: 'process-explorer://',
  })

  expect(result).toMatchObject({
    id: 5,
    initial: false,
    languageId: 'plaintext',
    message: "Find file references isn't supported for Process Explorer.",
    offset: 0,
    references: [],
    uri: 'process-explorer://',
  })
  expect(result.displayReferences).toStrictEqual([])
})

test('loadContent - uses the active builtin URI when there is no text editor', async () => {
  const mockRpc = createTestRpc({
    invoke: (method: string) => {
      if (method === 'GetActiveEditor.getActiveEditorId') {
        return -1
      }
      if (method === 'GetActiveEditor.getActiveUri') {
        return 'process-explorer://'
      }
      throw new Error(`unexpected method ${method}`)
    },
  })
  RendererWorker.set(mockRpc)

  const result = await LoadContent.loadContent(createDefaultState(6), {})

  expect(result).toMatchObject({
    id: 6,
    initial: false,
    message: "Find file references isn't supported for Process Explorer.",
    references: [],
    uri: 'process-explorer://',
  })
  expect(result.displayReferences).toStrictEqual([])
})

test('loadContent - reports when there is no active editor', async () => {
  const mockRpc = createTestRpc({
    invoke: (method: string) => {
      if (method === 'GetActiveEditor.getActiveEditorId') {
        return -1
      }
      throw new Error(`unexpected method ${method}`)
    },
  })
  RendererWorker.set(mockRpc)

  const result = await LoadContent.loadContent(createDefaultState(5), {})

  expect(result).toMatchObject({
    id: 5,
    initial: false,
    message: 'No Editor found',
  })
})

test('loads file references for the requested tab and current buffer without a cursor or definition lookup', async () => {
  const uri = 'file:///workspace/target.ts'
  const consumer = 'file:///workspace/consumer.ts'
  const text = 'export const unsavedValue = 1'
  const reference = { endColumnIndex: 45, endRowIndex: 0, startColumnIndex: 32, startRowIndex: 0, uri: consumer }
  const invocations: unknown[] = []
  const mockRpc = createTestRpc({
    invoke: (method: string, ...args: readonly unknown[]) => {
      switch (method) {
        case 'Extensions.activateByEvent':
          invocations.push([method, args[0]])
          return {}
        case 'Extensions.executeLanguageProvider':
          invocations.push([method, ...args])
          return { found: true, result: [reference] }
        case 'FileSystem.readFile':
          invocations.push([method, args[0]])
          return "import { unsavedValue } from './target.ts'"
        case 'GetActiveEditor.getOpenTextDocument':
          invocations.push([method, args[0]])
          return { text }
        case 'IconTheme.getIcons':
          return []
        default:
          throw new Error(`unexpected method ${method}`)
      }
    },
  })
  RendererWorker.set(mockRpc)
  ExtensionManagementWorker.set(mockRpc)

  const result = await LoadContent.loadContent(createDefaultState(1), { language: 'typescript', uri }, 'fileReferences')

  expect(invocations).toStrictEqual([
    ['GetActiveEditor.getOpenTextDocument', uri],
    ['Extensions.activateByEvent', 'onFileReferences:typescript'],
    ['Extensions.executeLanguageProvider', 'file reference', 'provideFileReferences', { languageId: 'typescript', text, uri }],
    ['FileSystem.readFile', consumer],
  ])
  expect(result.message).toBe('1 result in 1 file')
  expect(result.references).toStrictEqual([{ ...reference, lineText: "import { unsavedValue } from './target.ts'" }])
})
