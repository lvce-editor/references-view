import type { Reference } from '../Reference/Reference.ts'
import type { ReferencesState } from '../ReferencesState/ReferencesState.ts'
import { openUri, setSelections } from '../RendererWorker/RendererWorker.ts'

export const selectIndexLead = async (state: ReferencesState, index: number): Promise<ReferencesState> => {
  const { applicationId, displayReferences, references } = state
  // leaves directly follow their file row, so the leaf's position in its group is its offset from that row
  let groupIndex = index
  while (groupIndex >= 0 && displayReferences[groupIndex].depth !== 1) {
    groupIndex--
  }
  if (groupIndex < 0) {
    return state
  }
  const { uri } = displayReferences[groupIndex]
  const leafPosition = index - groupIndex
  const reference = references.filter((item) => item.uri === uri)[leafPosition - 1] as Reference | undefined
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
