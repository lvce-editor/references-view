import type { ReferencesState } from '../ReferencesState/ReferencesState.ts'
import { setUriCollapsed } from '../SetUriCollapsed/SetUriCollapsed.ts'

export const selectIndexExpanded = (state: ReferencesState, index: number): ReferencesState => {
  const { displayReferences } = state
  const { uri } = displayReferences[index]
  return setUriCollapsed(state, uri, true, index)
}
