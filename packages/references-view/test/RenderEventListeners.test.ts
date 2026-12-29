import { expect, test } from '@jest/globals'
import { renderEventListeners } from '../src/parts/RenderEventListeners/RenderEventListeners.ts'

test('renderEventListeners wires row clicks, row context menu and header actions', () => {
  expect(renderEventListeners()).toStrictEqual([
    { name: 'handleClickReference', params: ['handleClickReference', 'event.target.dataset.index'] },
    {
      name: 'handleContextMenu',
      params: ['handleContextMenu', 'event.target.dataset.index', 'event.clientX', 'event.clientY'],
      preventDefault: true,
    },
    { name: 'handleClickAction', params: ['handleClickAction', 'event.currentTarget.dataset.command'] },
  ])
})
