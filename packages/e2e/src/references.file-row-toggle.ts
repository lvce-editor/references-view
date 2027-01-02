import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'references.file-row-toggle'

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
  await expect(items).toHaveCount(4)
  const firstFile = items.nth(0)
  const firstFileExpandedChevron = firstFile.locator('.MaskIconChevronDown')
  await expect(firstFile).toHaveAttribute('aria-expanded', 'true')
  await expect(firstFileExpandedChevron).toHaveCount(1)

  // act: click the chevron of the first file
  // eslint-disable-next-line e2e/no-direct-click, @typescript-eslint/no-deprecated -- the chevron is only reachable through a pointer click
  await firstFileExpandedChevron.click()

  // assert: only that file's references are hidden
  const secondFile = items.nth(1)
  const firstFileCollapsedChevron = firstFile.locator('.MaskIconChevronRight')
  await expect(items).toHaveCount(3)
  await expect(firstFile).toHaveAttribute('aria-expanded', 'false')
  await expect(firstFileCollapsedChevron).toHaveCount(1)
  await expect(secondFile).toHaveText('other.xyz')

  // act: clicking the collapsed row again restores its references
  // eslint-disable-next-line e2e/no-direct-click, @typescript-eslint/no-deprecated -- the file row is only reachable through a pointer click
  await firstFile.click()

  // assert
  await expect(items).toHaveCount(4)
  await expect(firstFile).toHaveAttribute('aria-expanded', 'true')
}
