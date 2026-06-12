import { SSEAdapter } from '../types'

export class BrowserAdapter implements SSEAdapter {
  private eventSource: EventSource | null = null
  private chunkCallback: ((data: string | ArrayBuffer) => void) | null = null
  private errorCallback: ((error: Error) => void) | null = null
  private closeCallback: (() => void) | null = null

  connect(url: string, _headers: Record<string, string>): void {
    this.disconnect()

    const eventSource = new EventSource(url, {
      withCredentials: true,
    })

    eventSource.onmessage = (event: MessageEvent) => {
      this.chunkCallback?.(event.data)
    }

    eventSource.onerror = () => {
      if (eventSource.readyState === EventSource.CLOSED) {
        this.closeCallback?.()
      } else {
        this.errorCallback?.(new Error('SSE connection error'))
      }
    }

    this.eventSource = eventSource
  }

  disconnect(): void {
    if (this.eventSource) {
      this.eventSource.close()
      this.eventSource = null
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
