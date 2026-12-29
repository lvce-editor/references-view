export const restoreLanguageId = (state: unknown): string => {
  if (!state || typeof state !== 'object') {
    return ''
  }
  // callers requesting a specific file pass `language`, saveState stores `languageId`
  const { language, languageId } = state as { readonly language?: unknown; readonly languageId?: unknown }
  if (typeof language === 'string') {
    return language
  }
  if (typeof languageId === 'string') {
    return languageId
  }
  return ''
}
