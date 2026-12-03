import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { ViewletCommand } from '@lvce-editor/constants'
import type { ReferencesState } from '../ReferencesState/ReferencesState.ts'
import * as GetLocationsVirtualDom from '../GetLocationsVirtualDom/GetLocationsVirtualDom.ts'

export const renderItems = (oldState: ReferencesState, newState: ReferencesState): readonly [string, number, readonly VirtualDomNode[]] => {
  const { id, initial } = newState
  if (initial) {
    return [ViewletCommand.SetDom2, id, []]
  }
  const dom: readonly VirtualDomNode[] = GetLocationsVirtualDom.getLocationsVirtualDom(newState.displayReferences, newState.message)
  return [ViewletCommand.SetDom2, id, dom]
}
