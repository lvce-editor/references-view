import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'references.find-again-while-open'

// Requires an @lvce-editor/server release containing lvce-editor/lvce-editor#16725.
export const skip = 1

export const test: Test = async ({ Editor, expect, Extension, FileSystem, Locator, Main }) => {
  // arrange
  const url = import.meta.resolve('../.tmp/sample.reference-provider-basic').toString()
  await using _extension = await Extension.addWebExtension(url)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(
    `${tmpDir}/first.xyz`,
    `add(1,2)
`,
  )
  await FileSystem.writeFile(
    `${tmpDir}/second.xyz`,
    `add(3,4)
`,
  )
  await Main.openUri(`${tmpDir}/first.xyz`)
  await Editor.setCursor(0, 1)
  await Editor.findAllReferences()
  const viewletLocations = Locator('.Locations')
  const viewletReferencesMessage = Locator('.LocationsMessage')
  const referenceItems = viewletLocations.locator('.TreeItem')
  await expect(viewletReferencesMessage).toHaveText('1 result in 1 file')
  const firstReferenceItem = referenceItems.nth(0)
  await expect(firstReferenceItem).toHaveText('first.xyz')
  await Main.openUri(`${tmpDir}/second.xyz`)
  await Editor.setCursor(0, 1)

  // act
  await Editor.findAllReferences()

  // assert
  await expect(viewletReferencesMessage).toHaveText('1 result in 1 file')
  await expect(firstReferenceItem).toHaveText('second.xyz')
}
