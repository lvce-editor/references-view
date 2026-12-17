import type { Reference } from '../Reference/Reference.ts'
import * as Assert from '../Assert/Assert.ts'
import * as ExecuteProvider from '../ExecuteProvider/ExecuteProvider.ts'
import * as ExtensionManagementReference from '../ExtensionManagementReference/ExtensionManagementReference.ts'
import * as GetReferencesWithPreview from '../GetReferencesWithPreview/GetReferencesWithPreview.ts'

interface ReferencesResult {
  readonly found: boolean
  readonly references: readonly Reference[]
}

export const getReferences2 = async (
  uri: string,
  languageId: string,
  text: string,
  offset: number,
  position: unknown,
  assetDir: string,
  platform: number,
  applicationId?: string,
): Promise<ReferencesResult> => {
  const providerResult = await ExtensionManagementReference.executeReferenceProvider2(
    uri,
    languageId,
    text,
    offset,
    position,
    assetDir,
    platform,
    applicationId,
  )
  const references = await GetReferencesWithPreview.getReferencesWithPreview(providerResult.references, applicationId)
  return {
    found: providerResult.found,
    references,
  }
}

export const getFileReferences = async (
  uri: string,
  languageId: string,
  text: string,
  assetDir: string,
  platform: number,
  applicationId?: string,
): Promise<ReferencesResult> => {
  const { found, result } = await ExecuteProvider.executeProvider({
    applicationId,
    assetDir,
    event: `onFileReferences:${languageId}`,
    kind: 'file reference',
    method: 'provideFileReferences',
    params: [],
    platform,
    textDocument: { languageId, text, uri },
  })
  if (!found) {
    return { found, references: [] }
  }
  Assert.array(result)
  return {
    found,
    references: await GetReferencesWithPreview.getReferencesWithPreview(result as readonly Reference[], applicationId),
  }
}
