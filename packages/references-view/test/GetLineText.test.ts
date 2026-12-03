import { test, expect } from '@jest/globals'
import * as GetLineText from '../src/parts/GetLineText/GetLineText.js'

test.each([
  ['extract first line', 'hello world\nsecond line\nthird line', 0, 'hello world'],
  ['extract second line', 'first line\nhello world\nthird line', 1, 'hello world'],
  ['extract last line', 'first line\nsecond line\nhello world', 2, 'hello world'],
  ['work with single line', 'hello world', 0, 'hello world'],
  ['work with empty lines', 'first line\n\nthird line', 1, ''],
  ['trim whitespace', 'first line\n  hello world  \nthird line', 1, 'hello world'],
])('getLineText should %s', (_description, content, rowIndex, text) => {
  expect(GetLineText.getLineText(content, rowIndex, 0, rowIndex, 0)).toBe(text)
})
