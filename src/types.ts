export interface SSEClientOptions {
  baseUrl: string
  getToken: () => string | null | undefined
  getSseId: () => string
  reconnectInterval?: number
  maxReconnectAttempts?: number
}

export interface SSEAdapter {
  connect(url: string, headers: Record<string, string>): void
  disconnect(): void
  onChunk(callback: (data: string | ArrayBuffer) => void): void
  onError(callback: (error: Error) => void): void
  onClose(callback: () => void): void
}

export interface SSEEvent {
  event?: string
  data: unknown
}

export type EventHandler = (data: unknown) => void

export interface SSEClient {
  start(): void
  stop(): void
  join(roomName: string): Promise<void>
  leave(roomName: string): Promise<void>
  on(eventName: string, handler: EventHandler): void
  off(eventName: string, handler: EventHandler): void
  isConnected(): boolean
}

export interface ParsedSSEBlock {
  event?: string
  data: string
}

export interface WxRequestTask {
  abort(): void
  onChunkReceived?(callback: (chunk: { data: string | ArrayBuffer }) => void): void
  onHeadersReceived?(callback: () => void): void
  onError?(callback: (err: { errMsg: string }) => void): void
}

export interface WxRequestOptions {
  url: string
  method?: string
  enableChunked?: boolean
  responseType?: string
  header?: Record<string, string>
  success?: (res: { statusCode: number; data: unknown }) => void
  fail?: (err: { errMsg: string }) => void
  complete?: (res: { errMsg?: string }) => void
}

export type WxRequest = (options: WxRequestOptions) => WxRequestTask
