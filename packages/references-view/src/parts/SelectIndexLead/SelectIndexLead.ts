import type { Reference } from '../Reference/Reference.ts'
import type { ReferencesState } from '../ReferencesState/ReferencesState.ts'
import * as LocationType from '../LocationType/LocationType.ts'
import { openUri, setSelections } from '../RendererWorker/RendererWorker.ts'

export const selectIndexLead = async (state: ReferencesState, index: number): Promise<ReferencesState> => {
  const { applicationId, displayReferences, references } = state
  let referenceIndex = -1
  for (let i = 0; i <= index; i++) {
    if (displayReferences[i].type === LocationType.Leaf) {
      referenceIndex++
    }
  }
  // referenceIndex stays -1 when no leaf precedes the index
  const reference = references[referenceIndex] as Reference | undefined
  if (!reference) {
    return state
  }
  await openUri(reference.uri, true, undefined, applicationId)
  const { endColumnIndex, endRowIndex, startColumnIndex, startRowIndex } = reference
  if (
    typeof startRowIndex === 'number' &&
    typeof startColumnIndex === 'number' &&
    typeof endRowIndex === 'number' &&
    typeof endColumnIndex === 'number'
  ) {
    await setSelections([startRowIndex, startColumnIndex, endRowIndex, endColumnIndex], applicationId)
  }
  return {
    // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- commands run through ViewletRegistry.wrapCommand, which only passes the captured state; moving to a latest-state API is a separate refactor
    ...state,
    focusedIndex: index,
  }
}
