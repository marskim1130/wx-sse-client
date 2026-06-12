import { SSEClientOptions, SSEClient, WxRequest } from './types'
import { SSEClientImpl } from './client'
import { WxAdapter } from './adapters/wx'
import { BrowserAdapter } from './adapters/browser'

export type { SSEClient, SSEClientOptions, WxRequest } from './types'
export { SSEClientImpl } from './client'
export { WxAdapter } from './adapters/wx'
export { BrowserAdapter } from './adapters/browser'

declare const wx: { request: Function } | undefined

export function createSSEClient(options: SSEClientOptions): SSEClient {
  if (typeof window !== 'undefined' && typeof EventSource !== 'undefined') {
    return new SSEClientImpl(options, new BrowserAdapter())
  }

  if (typeof wx !== 'undefined' && typeof wx.request === 'function') {
    return new SSEClientImpl(options, new WxAdapter(wx.request as WxRequest))
  }

  throw new Error(
    'Unable to detect environment. Use createWxSSEClient() or createBrowserSSEClient() directly.'
  )
}

export interface WxSSEClientOptions extends SSEClientOptions {
  wxRequest: WxRequest
}

export function createWxSSEClient(options: WxSSEClientOptions): SSEClient {
  const { wxRequest, ...clientOptions } = options
  return new SSEClientImpl(clientOptions, new WxAdapter(wxRequest))
}

export function createBrowserSSEClient(options: SSEClientOptions): SSEClient {
  return new SSEClientImpl(options, new BrowserAdapter())
}
