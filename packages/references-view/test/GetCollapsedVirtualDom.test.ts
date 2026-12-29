import { test, expect } from '@jest/globals'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { DisplayReference } from '../src/parts/DisplayReference/DisplayReference.ts'
import * as ClassNames from '../src/parts/ClassNames/ClassNames.ts'
import * as GetCollapsedVirtualDom from '../src/parts/GetCollapsedVirtualDom/GetCollapsedVirtualDom.ts'
import * as LocationType from '../src/parts/LocationType/LocationType.ts'

test('getCollapsedVirtualDom keeps the file icon and shows a right chevron', () => {
  const location: DisplayReference = {
    depth: 0,
    endOffset: undefined,
    icon: 'file-icon.png',
    index: 0,
    lineText: '',
    name: 'example.ts',
    posInSet: 1,
    setSize: 1,
    startOffset: undefined,
    type: LocationType.Collapsed,
    uri: 'file:///example.ts',
  }

  const result = GetCollapsedVirtualDom.getCollapsedVirtualDom(location)

  expect(result).toStrictEqual([
    {
      ariaExpanded: false,
      childCount: 3,
      className: ClassNames.TreeItem,
      'data-index': 0,
      id: 'Reference-0',
      role: 'treeitem',
      type: VirtualDomElements.Div,
    },
    {
      childCount: 0,
      className: 'Chevron MaskIconChevronRight',
      'data-index': 0,
      type: VirtualDomElements.Div,
    },
    {
      className: ClassNames.FileIcon,
      'data-index': 0,
      src: 'file-icon.png',
      type: VirtualDomElements.Img,
    },
    {
      childCount: 0,
      text: 'example.ts',
      type: VirtualDomElements.Text,
    },
  ])
})

test('getCollapsedVirtualDom without an icon has only chevron and name', () => {
  const location: DisplayReference = {
    depth: 0,
    endOffset: undefined,
    icon: '',
    index: 3,
    lineText: '',
    name: 'example.ts',
    posInSet: 1,
    setSize: 1,
    startOffset: undefined,
    type: LocationType.Collapsed,
    uri: 'file:///example.ts',
  }

  const result = GetCollapsedVirtualDom.getCollapsedVirtualDom(location)

  expect(result[0]).toMatchObject({ childCount: 2, 'data-index': 3 })
  expect(result).toHaveLength(3)
  expect(result.some((node) => node.className === ClassNames.FileIcon)).toBe(false)
})
