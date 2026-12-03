import * as DirentType from '../DirentType/DirentType.ts'
import { getBaseName } from '../GetBaseName/GetBaseName.ts'
import { getSimpleIconRequestType } from '../GetSimpleIconRequestType/GetSimpleIconRequestType.ts'

export const toSimpleIconRequest = (request: { readonly uri: string }): { readonly name: string; readonly type: 1 | 2 } => {
  const { uri } = request
  const name = getBaseName(uri)
  return {
    name,
    type: getSimpleIconRequestType(DirentType.File),
  }
}
