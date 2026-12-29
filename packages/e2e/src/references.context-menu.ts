import type { Test } from '@lvce-editor/test-with-playwright'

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
  const menu = Locator('.Menu')
  const menuItems = menu.locator('.MenuItem')
  const referenceRow = items.nth(1)
  await expect(items).toHaveCount(2)

  // act: right click a reference row. Locator.click is synthetic and sends no contextmenu event, so dispatch one
  // eslint-disable-next-line e2e/no-direct-click, @typescript-eslint/no-deprecated -- the contextmenu event is only produced by a real right click
  await referenceRow.dispatchEvent('contextmenu', { bubbles: true, button: 2, cancelable: true })

  // assert: the row's entry comes first, followed by the header actions
  await expect(menu).toBeVisible()
  await expect(menuItems).toHaveCount(3)
  const openItem = menuItems.nth(0)
  const collapseAllItem = menuItems.nth(1)
  const clearItem = menuItems.nth(2)
  await expect(openItem).toHaveText('Open')
  await expect(collapseAllItem).toHaveText('Collapse All')
  await expect(clearItem).toHaveText('Clear')
}
