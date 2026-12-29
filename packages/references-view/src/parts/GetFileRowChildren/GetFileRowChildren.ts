import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { mergeClassNames, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { DisplayReference } from '../DisplayReference/DisplayReference.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as VirtualDomHelpers from '../VirtualDomHelpers/VirtualDomHelpers.ts'

// Chevron, file icon and name of a file row. Each child carries the row's data-index so clicks on it select the row.
export const getFileRowChildren = (location: DisplayReference, expanded: boolean): readonly VirtualDomNode[] => {
  const { icon, index, name } = location
  const chevron: VirtualDomNode = {
    childCount: 0,
    className: mergeClassNames(ClassNames.Chevron, expanded ? ClassNames.MaskIconChevronDown : ClassNames.MaskIconChevronRight),
    'data-index': index,
    type: VirtualDomElements.Div,
  }
  const fileIconDom: readonly VirtualDomNode[] = icon
    ? [
        {
          className: ClassNames.FileIcon,
          'data-index': index,
          src: icon,
          type: VirtualDomElements.Img,
        },
      ]
    : []
  return [chevron, ...fileIconDom, VirtualDomHelpers.text(name)]
}
