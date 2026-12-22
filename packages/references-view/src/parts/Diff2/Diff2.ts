import * as Diff from '../Diff/Diff.ts'
import * as ReferencesStates from '../ReferencesStates/ReferencesStates.ts'

export const diff2 = (uid: number): readonly number[] => {
  const { newState, oldState } = ReferencesStates.get(uid)
  const diffResult = Diff.diff(oldState, newState)
  return diffResult
}
