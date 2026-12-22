import type { ReferencesState } from '../ReferencesState/ReferencesState.ts'
import { selectIndex } from '../SelectIndex/SelectIndex.ts'

export const selectCurrent = (state: ReferencesState): Promise<ReferencesState> => {
  const { focusedIndex } = state
  return selectIndex(state, focusedIndex)
}
