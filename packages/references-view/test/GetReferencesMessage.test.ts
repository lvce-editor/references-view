import { test, expect } from '@jest/globals'
import * as GetReferencesMessage from '../src/parts/GetReferencesMessage/GetReferencesMessage.js'

const { getMessage } = GetReferencesMessage

test.each([
  ['no results message for 0 results', 0, 0],
  ['one result message for 1 result in 1 file', 1, 1],
  ['many results in one file message', 5, 1],
  ['many results in many files message', 10, 3],
])('getMessage should return %s', (_description, results, files) => {
  const message = getMessage(results, files)
  expect(typeof message).toBe('string')
  expect(message.length).toBeGreaterThan(0)
})

test('getUnsupportedUriMessage should name the unsupported builtin view', () => {
  expect(GetReferencesMessage.getUnsupportedUriMessage('process-explorer://')).toBe("Find file references isn't supported for Process Explorer.")
})

test('getUnsupportedUriMessage should leave other URI schemes supported', () => {
  expect(GetReferencesMessage.getUnsupportedUriMessage('memfs://workspace/file.ts')).toBeUndefined()
  expect(GetReferencesMessage.getUnsupportedUriMessage('file:///workspace/file.ts')).toBeUndefined()
})
