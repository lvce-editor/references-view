import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'references.context-menu'

export const test: Test = async ({ Command, ContextMenu, Editor, expect, Extension, FileSystem, Locator, Main }) => {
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

  // act: open the context menu for the reference row. Locator.click({ button: 'right' }) is synthetic
  // and sends no contextmenu event, so the menu is opened through the host command with explicit coordinates.
  await Command.execute('References.handleContextMenu', '1', 100, 100)

  // assert
  const menu = Locator('.Menu')
  const menuEntries = menu.locator('.MenuItem')
  await expect(menu).toBeVisible()
  const openEntry = menuEntries.nth(0)
  const collapseAllEntry = menuEntries.nth(1)
  const clearEntry = menuEntries.nth(2)
  await expect(menuEntries).toHaveCount(3)
  await expect(openEntry).toHaveText('Open')
  await expect(collapseAllEntry).toHaveText('Collapse All')
  await expect(clearEntry).toHaveText('Clear')

  // act: choosing Clear from the menu removes the references
  await ContextMenu.selectItem('Clear')

  // assert
  const message = Locator('.LocationsMessage')
  await expect(message).toHaveText('No Results')
}
