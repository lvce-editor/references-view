import * as Assert from '../Assert/Assert.ts'

export const getUniqueObjectCount = <T, K extends keyof T & string>(objects: readonly Readonly<T>[], key: K): number => {
  Assert.array(objects)
  Assert.string(key)
  return new Set(objects.map((object) => object[key])).size
}
