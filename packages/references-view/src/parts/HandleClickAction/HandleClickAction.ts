import type { ReferencesState } from '../ReferencesState/ReferencesState.ts'
import { clear } from '../Clear/Clear.ts'
import { collapseAll } from '../CollapseAll/CollapseAll.ts'

// Header buttons send their command name through one listener, so every button reaches the same worker command.
export const handleClickAction = async (state: ReferencesState, command: string): Promise<ReferencesState> => {
  switch (command) {
    case 'clear':
      return clear(state)
    case 'collapseAll':
      return collapseAll(state)
    default:
      return state
  }
}
