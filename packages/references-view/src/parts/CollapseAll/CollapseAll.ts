import type { Reference } from '../Reference/Reference.ts'
import type { ReferencesState } from '../ReferencesState/ReferencesState.ts'
import { recomputeDisplayReferences } from '../RecomputeDisplayReferences/RecomputeDisplayReferences.ts'

const getUri = (reference: Reference): string => {
  return reference.uri
}

export const collapseAll = async (state: ReferencesState): Promise<ReferencesState> => {
  const { references } = state
  const uris = [...new Set(references.map(getUri))]
  return {
    ...state,
    collapsedUris: uris,
    displayReferences: recomputeDisplayReferences(state, uris),
  }
}
