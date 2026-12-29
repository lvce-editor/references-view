import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { AriaRoles, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { DisplayReference } from '../DisplayReference/DisplayReference.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as GetFileRowChildren from '../GetFileRowChildren/GetFileRowChildren.ts'

export const getExpandedVirtualDom = (location: DisplayReference): readonly VirtualDomNode[] => {
  const { index } = location
  const children = GetFileRowChildren.getFileRowChildren(location, true)
  return [
    {
      ariaExpanded: true,
      childCount: children.length,
      className: ClassNames.TreeItem,
      'data-index': index,
      id: `Reference-${index}`,
      paddingLeft: '1rem',
      role: AriaRoles.TreeItem,
      type: VirtualDomElements.Div,
    },
    ...children,
  ]
}
