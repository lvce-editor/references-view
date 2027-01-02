import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'references.header-collapse-all-button'

export const test: Test = async ({ Editor, expect, Extension, FileSystem, Locator, Main }) => {
  // arrange
  const url = import.meta.resolve('../.tmp/sample.reference-provider-advanced').toString()
  await using _extension = await Extension.addWebExtension(url)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/multiple-files.xyz`, 'first()\n')
  await FileSystem.writeFile(`${tmpDir}/other.xyz`, 'second()\n')
  await Main.openUri(`${tmpDir}/multiple-files.xyz`)
  await Editor.setCursor(0, 0)
  await Editor.findAllReferences()
  const items = Locator('.LocationList .TreeItem')
  const message = Locator('.LocationsMessage')
  const collapseAllButton = Locator('.Actions button[data-command="collapseAll"]')
  await expect(items).toHaveCount(4)

  // act: the header button must be clicked for real
  // eslint-disable-next-line e2e/no-direct-click, @typescript-eslint/no-deprecated -- header buttons are only reachable through a pointer click
  await collapseAllButton.click()

  // assert
  const firstFile = items.nth(0)
  const secondFile = items.nth(1)
  const firstFileChevron = firstFile.locator('.MaskIconChevronRight')
  await expect(message).toHaveText('2 results in 2 files')
  await expect(items).toHaveCount(2)
  await expect(firstFile).toHaveAttribute('aria-expanded', 'false')
  await expect(secondFile).toHaveAttribute('aria-expanded', 'false')
  await expect(firstFileChevron).toHaveCount(1)
}
