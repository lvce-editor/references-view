import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'references.header-clear-button'

export const test: Test = async ({ Editor, expect, Extension, FileSystem, Locator, Main }) => {
  // arrange
  const url = import.meta.resolve('../.tmp/sample.reference-provider-advanced').toString()
  await using _extension = await Extension.addWebExtension(url)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/clear-results.xyz`, 'const value = 1\n')
  await Main.openUri(`${tmpDir}/clear-results.xyz`)
  await Editor.setCursor(0, 0)
  await Editor.findAllReferences()
  const items = Locator('.LocationList .TreeItem')
  const message = Locator('.LocationsMessage')
  const clearButton = Locator('.Actions button[data-command="clear"]')
  await expect(items).toHaveCount(2)

  // act: the header button must be clicked for real, Command.execute would bypass its wiring
  // eslint-disable-next-line e2e/no-direct-click, @typescript-eslint/no-deprecated -- header buttons are only reachable through a pointer click
  await clearButton.click()

  // assert
  await expect(message).toHaveText('No Results')
  await expect(items).toHaveCount(0)
}
