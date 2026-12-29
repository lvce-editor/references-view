import type { ReferencesState } from '../ReferencesState/ReferencesState.ts'

// A right click first focuses the row it was made on. The host then opens the menu for that row.
export const handleContextMenu = (state: ReferencesState, dataIndex: string): ReferencesState => {
  const index = Number.parseInt(dataIndex, 10)
  const { displayReferences } = state
  if (Number.isNaN(index) || index < 0 || index >= displayReferences.length) {
    return state
  }
  return { ...state, focusedIndex: index }
}
