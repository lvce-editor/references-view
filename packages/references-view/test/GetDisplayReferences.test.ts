import { test, expect } from '@jest/globals'
import type { Reference } from '../src/parts/Reference/Reference.ts'
import * as GetDisplayReferences from '../src/parts/GetDisplayReferences/GetDisplayReferences.ts'
import * as LocationType from '../src/parts/LocationType/LocationType.ts'

test('getDisplayReferences with empty references', () => {
  const references: readonly Reference[] = []

  const collapsedUris: readonly string[] = []
  const result = GetDisplayReferences.getDisplayReferences(references, [], collapsedUris)
  expect(result).toStrictEqual([])
})

test('getDisplayReferences with single reference', () => {
  const references: readonly Reference[] = [
    {
      endColumnIndex: 13,
      lineText: 'const example = "test"',
      startColumnIndex: 6,
      uri: '/path/to/file.ts',
    },
  ]

  const collapsedUris: readonly string[] = []

  const result = GetDisplayReferences.getDisplayReferences(references, [''], collapsedUris)

  expect(result).toHaveLength(2)

  // Check file header
  expect(result[0]).toStrictEqual({
    depth: 1,
    endOffset: 0,
    icon: '',
    index: 0,
    lineText: '',
    name: 'file.ts',
    posInSet: 1,
    setSize: 1,
    startOffset: 0,
    type: LocationType.Expanded,
    uri: '/path/to/file.ts',
  })

  // Check leaf reference
  expect(result[1]).toStrictEqual({
    depth: 2,
    endOffset: 13,
    icon: '',
    index: 1,
    lineText: 'const example = "test"',
    name: '',
    posInSet: 1,
    setSize: 1,
    startOffset: 6,
    type: LocationType.Leaf,
    uri: '',
  })
})

test('getDisplayReferences with multiple references in same file', () => {
  const references: readonly Reference[] = [
    {
      endColumnIndex: 13,
      lineText: 'const example = "test"',
      startColumnIndex: 6,
      uri: '/path/to/file.ts',
    },
    {
      endColumnIndex: 13,
      lineText: 'const another = "value"',
      startColumnIndex: 6,
      uri: '/path/to/file.ts',
    },
  ]

  const collapsedUris: readonly string[] = []

  const result = GetDisplayReferences.getDisplayReferences(references, ['', ''], collapsedUris)

  expect(result).toHaveLength(3)

  // Check file header
  expect(result[0]).toStrictEqual({
    depth: 1,
    endOffset: 0,
    icon: '',
    index: 0,
    lineText: '',
    name: 'file.ts',
    posInSet: 1,
    setSize: 1,
    startOffset: 0,
    type: LocationType.Expanded,
    uri: '/path/to/file.ts',
  })

  // Check first leaf reference
  expect(result[1]).toStrictEqual({
    depth: 2,
    endOffset: 13,
    icon: '',
    index: 1,
    lineText: 'const example = "test"',
    name: '',
    posInSet: 1,
    setSize: 1,
    startOffset: 6,
    type: LocationType.Leaf,
    uri: '',
  })

  // Check second leaf reference
  expect(result[2]).toStrictEqual({
    depth: 2,
    endOffset: 13,
    icon: '',
    index: 2,
    lineText: 'const another = "value"',
    name: '',
    posInSet: 2,
    setSize: 1,
    startOffset: 6,
    type: LocationType.Leaf,
    uri: '',
  })
})

test('getDisplayReferences with references from different files', () => {
  const references: readonly Reference[] = [
    {
      endColumnIndex: 13,
      lineText: 'const example = "test"',
      startColumnIndex: 6,
      uri: '/path/to/file1.ts',
    },
    {
      endColumnIndex: 13,
      lineText: 'const another = "value"',
      startColumnIndex: 6,
      uri: '/path/to/file2.ts',
    },
  ]

  const collapsedUris: readonly string[] = []

  const result = GetDisplayReferences.getDisplayReferences(references, ['', ''], collapsedUris)

  expect(result).toHaveLength(4)

  // Check first file header
  expect(result[0]).toStrictEqual({
    depth: 1,
    endOffset: 0,
    icon: '',
    index: 0,
    lineText: '',
    name: 'file1.ts',
    posInSet: 1,
    setSize: 1,
    startOffset: 0,
    type: LocationType.Expanded,
    uri: '/path/to/file1.ts',
  })

  // Check first leaf reference
  expect(result[1]).toStrictEqual({
    depth: 2,
    endOffset: 13,
    icon: '',
    index: 1,
    lineText: 'const example = "test"',
    name: '',
    posInSet: 1,
    setSize: 1,
    startOffset: 6,
    type: LocationType.Leaf,
    uri: '',
  })

  // Check second file header
  expect(result[2]).toStrictEqual({
    depth: 1,
    endOffset: 0,
    icon: '',
    index: 2,
    lineText: '',
    name: 'file2.ts',
    posInSet: 2,
    setSize: 1,
    startOffset: 0,
    type: LocationType.Expanded,
    uri: '/path/to/file2.ts',
  })

  // Check second leaf reference
  expect(result[3]).toStrictEqual({
    depth: 2,
    endOffset: 13,
    icon: '',
    index: 3,
    lineText: 'const another = "value"',
    name: '',
    posInSet: 1,
    setSize: 1,
    startOffset: 6,
    type: LocationType.Leaf,
    uri: '',
  })
})

test('getDisplayReferences with startOffset and endOffset instead of column indices', () => {
  const references: readonly Reference[] = [
    {
      endOffset: 17,
      lineText: 'const example = "test"',
      startOffset: 10,
      uri: '/path/to/file.ts',
    },
  ]

  const collapsedUris: readonly string[] = []

  const result = GetDisplayReferences.getDisplayReferences(references, [''], collapsedUris)

  expect(result[1]).toStrictEqual({
    depth: 2,
    endOffset: 17,
    icon: '',
    index: 1,
    lineText: 'const example = "test"',
    name: '',
    posInSet: 1,
    setSize: 1,
    startOffset: 10,
    type: LocationType.Leaf,
    uri: '',
  })
})

test('getDisplayReferences with fallback values in a subsequent reference', () => {
  const references: readonly Reference[] = [
    {
      endColumnIndex: 13,
      lineText: 'const example = "test"',
      startColumnIndex: 6,
      uri: '/path/to/file.ts',
    },
    {
      endOffset: 17,
      startOffset: 10,
      uri: '/path/to/file.ts',
    },
  ]

  const result = GetDisplayReferences.getDisplayReferences(references, ['', ''], [])

  expect(result[2]).toStrictEqual({
    depth: 2,
    endOffset: 17,
    icon: '',
    index: 2,
    lineText: '',
    name: '',
    posInSet: 2,
    setSize: 1,
    startOffset: 10,
    type: LocationType.Leaf,
    uri: '',
  })
})

test('getDisplayReferences with collapsed uri', () => {
  const references: readonly Reference[] = [
    {
      endColumnIndex: 13,
      lineText: 'const example = "test"',
      startColumnIndex: 6,
      uri: '/path/to/file.ts',
    },
    {
      endColumnIndex: 9,
      lineText: 'const second = "test"',
      startColumnIndex: 6,
      uri: '/path/to/file.ts',
    },
  ]

  const result = GetDisplayReferences.getDisplayReferences(references, ['icon-file', 'icon-file'], ['/path/to/file.ts'])

  expect(result).toStrictEqual([
    {
      depth: 1,
      endOffset: 0,
      icon: 'icon-file',
      index: 0,
      lineText: '',
      name: 'file.ts',
      posInSet: 1,
      setSize: 1,
      startOffset: 0,
      type: LocationType.Collapsed,
      uri: '/path/to/file.ts',
    },
  ])
})

test('getDisplayReferences hides leaves of every collapsed file and keeps the others', () => {
  const references: readonly Reference[] = [
    { endColumnIndex: 1, lineText: 'a1', startColumnIndex: 0, uri: '/a.ts' },
    { endColumnIndex: 1, lineText: 'b1', startColumnIndex: 0, uri: '/b.ts' },
    { endColumnIndex: 1, lineText: 'a2', startColumnIndex: 0, uri: '/a.ts' },
  ]

  const result = GetDisplayReferences.getDisplayReferences(references, ['', ''], ['/a.ts'])

  expect(result.map((item) => [item.type, item.uri, item.lineText])).toStrictEqual([
    [LocationType.Collapsed, '/a.ts', ''],
    [LocationType.Expanded, '/b.ts', ''],
    [LocationType.Leaf, '', 'b1'],
  ])
})

test('getDisplayReferences keeps the icon of each file and falls back to an empty icon', () => {
  const references: readonly Reference[] = [
    { endColumnIndex: 1, lineText: 'a1', startColumnIndex: 0, uri: '/a.ts' },
    { endColumnIndex: 1, lineText: 'b1', startColumnIndex: 0, uri: '/b.ts' },
  ]

  const result = GetDisplayReferences.getDisplayReferences(references, ['icon-a'], [])

  expect(result[0]).toMatchObject({ icon: 'icon-a', uri: '/a.ts' })
  expect(result[2]).toMatchObject({ icon: '', uri: '/b.ts' })
})

test('getDisplayReferences with empty lineText', () => {
  const references: readonly Reference[] = [
    {
      endColumnIndex: 0,
      lineText: '',
      startColumnIndex: 0,
      uri: '/path/to/file.ts',
    },
  ]

  const collapsedUris: readonly string[] = []

  const result = GetDisplayReferences.getDisplayReferences(references, [''], collapsedUris)

  expect(result[1]).toStrictEqual({
    depth: 2,
    endOffset: 0,
    icon: '',
    index: 1,
    lineText: '',
    name: '',
    posInSet: 1,
    setSize: 1,
    startOffset: 0,
    type: LocationType.Leaf,
    uri: '',
  })
})

test('getDisplayReferences with missing lineText', () => {
  const references: readonly Reference[] = [
    {
      endColumnIndex: 13,
      startColumnIndex: 6,
      uri: '/path/to/file.ts',
    },
  ]

  const collapsedUris: readonly string[] = []

  const result = GetDisplayReferences.getDisplayReferences(references, [''], collapsedUris)

  expect(result[1]).toStrictEqual({
    depth: 2,
    endOffset: 13,
    icon: '',
    index: 1,
    lineText: '',
    name: '',
    posInSet: 1,
    setSize: 1,
    startOffset: 6,
    type: LocationType.Leaf,
    uri: '',
  })
})

test('getDisplayReferences with file path without extension', () => {
  const references: readonly Reference[] = [
    {
      endColumnIndex: 13,
      lineText: 'const example = "test"',
      startColumnIndex: 6,
      uri: '/path/to/file',
    },
  ]

  const collapsedUris: readonly string[] = []

  const result = GetDisplayReferences.getDisplayReferences(references, [''], collapsedUris)

  expect(result[0]).toStrictEqual({
    depth: 1,
    endOffset: 0,
    icon: '',
    index: 0,
    lineText: '',
    name: 'file',
    posInSet: 1,
    setSize: 1,
    startOffset: 0,
    type: LocationType.Expanded,
    uri: '/path/to/file',
  })
})

test('getDisplayReferences with empty uri', () => {
  const references: readonly Reference[] = [
    {
      endColumnIndex: 13,
      lineText: 'const example = "test"',
      startColumnIndex: 6,
      uri: '',
    },
  ]

  const result = GetDisplayReferences.getDisplayReferences(references, [''], [])

  expect(result).toHaveLength(2)
  expect(result[0]).toMatchObject({ depth: 1, name: '', type: LocationType.Expanded, uri: '' })
  expect(result[1]).toMatchObject({ depth: 2, index: 1, lineText: 'const example = "test"', type: LocationType.Leaf })
})

test('getDisplayReferences with complex file structure groups non-contiguous references under one file', () => {
  const references: readonly Reference[] = [
    {
      endColumnIndex: 13,
      lineText: 'const example = "test"',
      startColumnIndex: 6,
      uri: '/path/to/file1.ts',
    },
    {
      endColumnIndex: 13,
      lineText: 'const another = "value"',
      startColumnIndex: 6,
      uri: '/path/to/file1.ts',
    },
    {
      endColumnIndex: 11,
      lineText: 'const third = "item"',
      startColumnIndex: 6,
      uri: '/path/to/file2.ts',
    },
    {
      endColumnIndex: 12,
      lineText: 'const fourth = "last"',
      startColumnIndex: 6,
      uri: '/path/to/file1.ts',
    },
  ]

  const result = GetDisplayReferences.getDisplayReferences(references, ['', '', '', ''], [])

  expect(result).toHaveLength(6)

  // One header per file, in first-appearance order
  expect(result[0]).toMatchObject({ name: 'file1.ts', posInSet: 1, type: LocationType.Expanded, uri: '/path/to/file1.ts' })
  expect(result[1]).toMatchObject({ lineText: 'const example = "test"', posInSet: 1 })
  expect(result[2]).toMatchObject({ lineText: 'const another = "value"', posInSet: 2 })
  expect(result[3]).toMatchObject({ lineText: 'const fourth = "last"', posInSet: 3 })
  expect(result[4]).toMatchObject({ name: 'file2.ts', posInSet: 2, type: LocationType.Expanded, uri: '/path/to/file2.ts' })
  expect(result[5]).toMatchObject({ lineText: 'const third = "item"', posInSet: 1 })
  expect(result.map((item) => item.index)).toStrictEqual([0, 1, 2, 3, 4, 5])
  expect(result.filter((item) => item.depth === 1)).toHaveLength(2)
})
