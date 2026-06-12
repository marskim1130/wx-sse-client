import { SSEAdapter, WxRequest, WxRequestTask } from '../types'

export class WxAdapter implements SSEAdapter {
  private request: WxRequest
  private task: WxRequestTask | null = null
  private chunkCallback: ((data: string | ArrayBuffer) => void) | null = null
  private errorCallback: ((error: Error) => void) | null = null
  private closeCallback: (() => void) | null = null

  constructor(request: WxRequest) {
    this.request = request
  }

  connect(url: string, headers: Record<string, string>): void {
    this.disconnect()

    const task = this.request({
      url,
      method: 'GET',
      enableChunked: true,
      responseType: 'arraybuffer',
      header: {
        Accept: 'text/event-stream',
        ...headers,
      },
      fail: (err) => {
        if (err.errMsg?.includes('abort')) return
        this.errorCallback?.(new Error(err.errMsg))
      },
      complete: (res) => {
        if (res.errMsg?.includes('abort')) return
        this.closeCallback?.()
      },
    })

    this.task = task

    task.onChunkReceived?.((chunk) => {
      this.chunkCallback?.(chunk.data)
    })
  }

  disconnect(): void {
    if (this.task) {
      this.task.abort()
      this.task = null
    }
  }

  onChunk(callback: (data: string | ArrayBuffer) => void): void {
    this.chunkCallback = callback
  }

  onError(callback: (error: Error) => void): void {
    this.errorCallback = callback
  }

  onClose(callback: () => void): void {
    this.closeCallback = callback
  }
}
