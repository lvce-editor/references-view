export const restorePosition = (state: unknown): object | null => {
  if (state && typeof state === 'object' && 'position' in state) {
    const { position } = state
    if (typeof position === 'object') {
      return position
    }
  }
  return {}
}
