import type { IViewletCommand } from '../ViewletCommand/ViewletCommand.ts'
import * as ApplyRender from '../ApplyRender/ApplyRender.ts'
import * as Diff2 from '../Diff2/Diff2.ts'
import * as ReferencesStates from '../ReferencesStates/ReferencesStates.ts'

export const render2 = (uid: number, diffResult: readonly number[]): readonly IViewletCommand[] => {
  const pendingDiffs = [...new Set([...diffResult, ...Diff2.diff2(uid)])]
  const { newState, oldState } = ReferencesStates.get(uid)
  ReferencesStates.set(uid, newState, newState)
  const commands = ApplyRender.applyRender(oldState, newState, pendingDiffs)
  return commands
}
