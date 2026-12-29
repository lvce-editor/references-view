import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { ViewletAction } from '../ViewletAction/ViewletAction.ts'
import type { VirtualDomNode } from '../VirtualDomNode/VirtualDomNode.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DomEventListenerFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'
import * as GetIconVirtualDom from '../GetIconVirtualDom/GetIconVirtualDom.ts'

export const getActionButtonVirtualDom = (action: ViewletAction): readonly VirtualDomNode[] => {
  const { command, disabled, icon = '', id } = action
  return [
    {
      childCount: 1,
      className: ClassNames.IconButton,
      'data-command': command,
      ...(disabled !== undefined && { disabled }),
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: id,
      type: VirtualDomElements.Button,
    },
    GetIconVirtualDom.getIconVirtualDom(icon),
  ]
}
