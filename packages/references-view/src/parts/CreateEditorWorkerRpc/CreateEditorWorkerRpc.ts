import { type Rpc, LazyTransferMessagePortRpcParent } from '@lvce-editor/rpc'
import * as SendMessagePortToEditorWorker from '../SendMessagePortToEditorWorker/SendMessagePortToEditorWorker.ts'

export const createEditorWorkerRpc = async (): Promise<Rpc> => {
  const rpc = await LazyTransferMessagePortRpcParent.create({
    commandMap: {},
    send: (port) => SendMessagePortToEditorWorker.sendMessagePortToEditorWorker(port, 0),
  })
  return rpc
}
