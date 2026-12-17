import { expect, jest, test } from '@jest/globals'
import * as RendererWorker from '../src/parts/RendererWorker/RendererWorker.ts'
import * as SendMessagePortToEditorWorker from '../src/parts/SendMessagePortToEditorWorker/SendMessagePortToEditorWorker.ts'
import { createTestRpc } from './CreateTestRpc.ts'

type Port = Parameters<typeof SendMessagePortToEditorWorker.sendMessagePortToEditorWorker>[0]

declare const MessageChannel: new () => { readonly port1: Port; readonly port2: Port }

test('sendMessagePortToEditorWorker sends port to editor worker', async () => {
  const invoke = jest.fn()
  const invokeAndTransfer = jest.fn()
  const mockRpc = createTestRpc({
    invoke: (method: string): unknown => {
      invoke(method)
      if (method === 'SendMessagePortToExtensionHostWorker.sendMessagePortToEditorWorker') {
        return
      }
      throw new Error(`unexpected method ${method}`)
    },
    invokeAndTransfer: (method: string, port: unknown, command: string, rpcId: unknown): unknown => {
      invokeAndTransfer(method, port, command, rpcId)
      if (method === 'SendMessagePortToExtensionHostWorker.sendMessagePortToEditorWorker') {
        return
      }
      throw new Error(`unexpected method ${method}`)
    },
  })
  RendererWorker.set(mockRpc)
  const { port1, port2 } = new MessageChannel()
  try {
    await SendMessagePortToEditorWorker.sendMessagePortToEditorWorker(port2, 0)
  } finally {
    port1.close()
    port2.close()
  }

  expect(invoke).toHaveBeenCalledTimes(0)
  expect(invokeAndTransfer).toHaveBeenCalledTimes(1)
  expect(invokeAndTransfer).toHaveBeenCalledWith(
    'SendMessagePortToExtensionHostWorker.sendMessagePortToEditorWorker',
    port2,
    'HandleMessagePort.handleMessagePort',
    0,
  )
})
