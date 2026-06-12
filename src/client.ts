import { SSEClientOptions, SSEAdapter, SSEClient, EventHandler } from './types'
import { SSEBuffer } from './core/buffer'
import { parseSSEBlock } from './core/parser'
import { EventEmitter } from './core/events'

export class SSEClientImpl implements SSEClient {
  private options: SSEClientOptions
  private adapter: SSEAdapter
  private buffer: SSEBuffer
  private emitter: EventEmitter
  private connected = false
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null
  private isManualClose = false

  constructor(options: SSEClientOptions, adapter: SSEAdapter) {
    this.options = options
    this.adapter = adapter
    this.buffer = new SSEBuffer()
    this.emitter = new EventEmitter()

    this.setupAdapter()
  }

  private setupAdapter(): void {
    this.adapter.onChunk((data) => {
      const text = typeof data === 'string' ? data : new TextDecoder().decode(data)
      const blocks = this.buffer.append(text)
      blocks.forEach(block => {
        const parsed = parseSSEBlock(block)
        if (parsed) {
          try {
            const json = JSON.parse(parsed.data)
            const eventData = json.data === undefined ? json : json.data
            const eventName = parsed.event || json.event || 'message'
            this.emitter.emit(eventName, eventData)
          } catch {
            console.warn('[SSE] Failed to parse:', parsed.data.slice(0, 120))
          }
        }
      })
    })

    this.adapter.onError((error) => {
      console.warn('[SSE] Error:', error.message)
      this.scheduleReconnect()
    })

    this.adapter.onClose(() => {
      this.connected = false
      if (!this.isManualClose) {
        this.scheduleReconnect()
      }
    })
  }

  start(): void {
    this.isManualClose = false
    this.connected = true
    this.buffer.clear()

    const url = `${this.options.baseUrl}/api/auth/message/subscribe/${encodeURIComponent(this.options.getSseId())}`
    const token = this.options.getToken()
    const headers: Record<string, string> = {}
    if (token) {
      headers.Authorization = `Bearer ${token}`
    }

    this.adapter.connect(url, headers)
  }

  stop(): void {
    this.isManualClose = true
    this.connected = false
    this.clearReconnectTimer()
    this.adapter.disconnect()
  }

  async join(roomName: string): Promise<void> {
    const url = `${this.options.baseUrl}/api/auth/message/join`
    const token = this.options.getToken()

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        id: this.options.getSseId(),
        name: roomName,
      }),
    })

    if (!response.ok) {
      throw new Error(`Join failed: ${response.status}`)
    }
  }

  async leave(roomName: string): Promise<void> {
    const url = `${this.options.baseUrl}/api/auth/message/leave`
    const token = this.options.getToken()

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        id: this.options.getSseId(),
        name: roomName,
      }),
    })

    if (!response.ok) {
      throw new Error(`Leave failed: ${response.status}`)
    }
  }

  on(eventName: string, handler: EventHandler): void {
    this.emitter.on(eventName, handler)
  }

  off(eventName: string, handler: EventHandler): void {
    this.emitter.off(eventName, handler)
  }

  isConnected(): boolean {
    return this.connected
  }

  private scheduleReconnect(): void {
    if (this.isManualClose) return

    this.clearReconnectTimer()
    const interval = this.options.reconnectInterval || 5000

    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null
      console.log('[SSE] Reconnecting...')
      this.start()
    }, interval)
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
  }
}
