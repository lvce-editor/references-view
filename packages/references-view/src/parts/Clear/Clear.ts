import type { ReferencesState } from '../ReferencesState/ReferencesState.ts'

export const clear = (state: ReferencesState): ReferencesState => {
  return {
    ...state,
    collapsedUris: [],
    displayReferences: [],
    message: 'No Results',
    references: [],
  }
}
