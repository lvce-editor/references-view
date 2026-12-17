import type { Reference } from '../Reference/Reference.ts'
import type { ReferencesState } from '../ReferencesState/ReferencesState.ts'
import * as FileSystem from '../FileSystem/FileSystem.ts'
import * as GetReferencesMessage from '../GetReferencesMessage/GetReferencesMessage.ts'
import * as LocationStrings from '../LocationStrings/LocationsStrings.ts'
import * as RendererWorker from '../RendererWorker/RendererWorker.ts'
import { restoreState } from '../RestoreState/RestoreState.ts'
import { getAndUpdateReferences, updateImplementations, updateReferences } from '../UpdateReferences/UpdateReferences.ts'

const isMemory = (uri: string): boolean => {
  return uri.startsWith('memfs://')
}

const isNoReferenceProviderError = (error: unknown): boolean => {
  return String(error).includes('No reference provider found')
}

export const loadContent = async (
  state: ReferencesState,
  savedState: unknown,
  locationType = 'references',
  implementations: readonly Reference[] = [],
): Promise<ReferencesState> => {
  const { applicationId } = state
  if (locationType === 'implementations') {
    return updateImplementations(state, implementations)
  }
  try {
    const { languageId, offset, position, uri } = restoreState(savedState)
    const fileReferences = locationType === 'fileReferences'
    if (uri && (fileReferences || !isMemory(uri))) {
      if (GetReferencesMessage.getUnsupportedUriMessage(uri)) {
        return await updateReferences(state, uri, languageId, '', offset, position, fileReferences)
      }
      const document = fileReferences ? await RendererWorker.getOpenTextDocument(uri, applicationId) : undefined
      const text = document?.text ?? (await FileSystem.readFile(uri, applicationId))
      return await updateReferences(state, uri, languageId, text, offset, position, fileReferences)
    }
    return await getAndUpdateReferences(state)
  } catch (error) {
    if (!isNoReferenceProviderError(error)) {
      throw error instanceof Error ? error : new Error(String(error))
    }
    return {
      ...state,
      initial: false,
      message: LocationStrings.noReferenceProviderRegistered(),
    }
  }
}
