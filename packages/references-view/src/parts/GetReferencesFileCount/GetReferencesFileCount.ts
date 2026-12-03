import type { Reference } from '../Reference/Reference.ts'
import * as GetUniqueObjectCount from '../GetUniqueObjectCount/GetUniqueObjectCount.ts'

export const getFileCount = (references: readonly Reference[]): number => {
  return GetUniqueObjectCount.getUniqueObjectCount(references, 'uri')
}
