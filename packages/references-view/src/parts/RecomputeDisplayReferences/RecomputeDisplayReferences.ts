import type { DisplayReference } from '../DisplayReference/DisplayReference.ts'
import type { ReferencesState } from '../ReferencesState/ReferencesState.ts'
import * as GetDisplayReferences from '../GetDisplayReferences/GetDisplayReferences.ts'
import * as LocationType from '../LocationType/LocationType.ts'

// Keeps the file icon of each file when the tree is rebuilt, since icons are only stored on file rows.
export const recomputeDisplayReferences = (state: ReferencesState, collapsedUris: readonly string[]): readonly DisplayReference[] => {
  const { displayReferences, references } = state
  const iconsByUri = new Map<string, string>()
  for (const displayReference of displayReferences) {
    if (displayReference.type !== LocationType.Leaf) {
      iconsByUri.set(displayReference.uri, displayReference.icon)
    }
  }
  const icons = references.map((reference) => iconsByUri.get(reference.uri) ?? '')
  return GetDisplayReferences.getDisplayReferences(references, icons, collapsedUris)
}
