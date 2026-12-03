import { expect, test } from '@jest/globals'
import type { ReferencesState } from '../src/parts/ReferencesState/ReferencesState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleClickReference } from '../src/parts/HandleClickReference/HandleClickReference.ts'

test('handleClickReference with valid numeric string', async () => {
  const state: ReferencesState = createDefaultState()
  const result = await handleClickReference(state, '0')
  expect(result).toBeDefined()
})

test.each(['invalid', '', '-1', '999'])('handleClickReference preserves state for index %j', async (index) => {
  const state = createDefaultState()
  await expect(handleClickReference(state, index)).resolves.toBe(state)
})
