import type { Reference } from '../Reference/Reference.ts'
import * as GetReferenceWithPreview from '../GetReferenceWithPreview/GetReferenceWithPreview.ts'

export const getReferencesWithPreview = async (references: readonly Reference[], applicationId?: string): Promise<readonly Reference[]> => {
  const withPreview = await Promise.all(references.map((reference) => GetReferenceWithPreview.getReferenceWithPreview(reference, applicationId)))
  return withPreview
}
