import type { Test } from '@lvce-editor/test-with-playwright'

// Enable after the lvce-editor host that owns the References context menu entries ships in the dependency under test.
export const skip = 1

export const name = 'references.context-menu'

export const test: Test = async ({ Editor, expect, Extension, FileSystem, Locator, Main }) => {
  // arrange
  const url = import.meta.resolve('../.tmp/sample.reference-provider-advanced').toString()
  await Extension.addWebExtension(url)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/clear-results.xyz`, 'const value = 1\n')
  await Main.openUri(`${tmpDir}/clear-results.xyz`)
  await Editor.setCursor(0, 0)
  await Editor.findAllReferences()
  const items = Locator('.LocationList .TreeItem')
  await expect(items).toHaveCount(2)

  const menu = Locator('.Menu')
  const menuEntries = menu.locator('.MenuEntry')
  const secondReference = items.nth(1)

  // act: right click a reference row
  // eslint-disable-next-line e2e/no-direct-click, @typescript-eslint/no-deprecated -- the context menu is only reachable through a pointer click
  await secondReference.click({ button: 'right' })

  // assert
  await expect(menu).toBeVisible()
  await expect(menuEntries).not.toHaveCount(0)
}
