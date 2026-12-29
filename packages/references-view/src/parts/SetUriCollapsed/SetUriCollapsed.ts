import type { ReferencesState } from '../ReferencesState/ReferencesState.ts'
import { recomputeDisplayReferences } from '../RecomputeDisplayReferences/RecomputeDisplayReferences.ts'

export const setUriCollapsed = (state: ReferencesState, uri: string, collapsed: boolean, index: number): ReferencesState => {
  const { collapsedUris: currentUris } = state
  const collapsedUris = collapsed ? [...new Set([...currentUris, uri])] : currentUris.filter((item) => item !== uri)
  return {
    ...state,
    collapsedUris,
    displayReferences: recomputeDisplayReferences(state, collapsedUris),
    focusedIndex: index,
  }
}
