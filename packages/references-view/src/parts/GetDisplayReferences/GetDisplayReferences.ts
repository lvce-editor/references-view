import type { DisplayReference } from '../DisplayReference/DisplayReference.ts'
import type { Reference } from '../Reference/Reference.ts'
import * as GetName from '../GetBaseName/GetBaseName.ts'
import * as LocationType from '../LocationType/LocationType.ts'

interface ReferenceGroup {
  readonly icon: string
  readonly references: Reference[]
}

const groupByUri = (references: readonly Reference[], icons: readonly string[]): Map<string, ReferenceGroup> => {
  const groups = new Map<string, ReferenceGroup>()
  for (let i = 0; i < references.length; i++) {
    const reference = references[i]
    const group = groups.get(reference.uri)
    if (group) {
      group.references.push(reference)
    } else {
      groups.set(reference.uri, { icon: icons[i] ?? '', references: [reference] })
    }
  }
  return groups
}

const getLeafDisplayReference = (reference: Reference, index: number, posInSet: number): DisplayReference => {
  return {
    depth: 2,
    endOffset: reference.endColumnIndex ?? reference.endOffset,
    icon: '',
    index,
    lineText: reference.lineText || '',
    name: '',
    posInSet,
    setSize: 1,
    startOffset: reference.startColumnIndex ?? reference.startOffset,
    type: LocationType.Leaf,
    uri: '',
  }
}

// Every file gets exactly one group row, even when its references are not contiguous.
// A collapsed file keeps its group row (type Collapsed) and emits no leaves.
export const getDisplayReferences = (
  references: readonly Reference[],
  icons: readonly string[],
  collapsedUris: readonly string[],
): readonly DisplayReference[] => {
  const displayReferences: DisplayReference[] = []
  let index = 0
  let outerPosInSet = 1
  for (const [uri, group] of groupByUri(references, icons)) {
    const isCollapsed = collapsedUris.includes(uri)
    displayReferences.push({
      depth: 1,
      endOffset: 0,
      icon: group.icon,
      index: index++,
      lineText: '',
      name: GetName.getBaseName(uri),
      posInSet: outerPosInSet++,
      setSize: 1,
      startOffset: 0,
      type: isCollapsed ? LocationType.Collapsed : LocationType.Expanded,
      uri,
    })
    if (isCollapsed) {
      continue
    }
    let innerPosInSet = 1
    for (const reference of group.references) {
      displayReferences.push(getLeafDisplayReference(reference, index++, innerPosInSet++))
    }
  }
  return displayReferences
}
