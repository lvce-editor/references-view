import type { DisplayReference } from '../DisplayReference/DisplayReference.ts'
import * as ReferencesStates from '../ReferencesStates/ReferencesStates.ts'

// Read-only lookup for the host's context menu, which needs the kind of row that was right clicked.
export const getDisplayReference = (id: number, index: number): DisplayReference | undefined => {
  const { newState } = ReferencesStates.get(id)
  return newState.displayReferences[index]
}
