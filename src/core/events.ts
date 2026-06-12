import { EventHandler } from '../types'

export class EventEmitter {
  private listeners: Record<string, EventHandler[]> = {}

  on(eventName: string, handler: EventHandler): void {
    if (!this.listeners[eventName]) {
      this.listeners[eventName] = []
    }
    this.listeners[eventName].push(handler)
  }

  off(eventName: string, handler: EventHandler): void {
    if (!this.listeners[eventName]) return
    this.listeners[eventName] = this.listeners[eventName].filter(h => h !== handler)
    if (this.listeners[eventName].length === 0) {
      delete this.listeners[eventName]
    }
  }

  emit(eventName: string, data: unknown): void {
    this.listeners[eventName]?.forEach(handler => handler(data))
  }

  removeAllListeners(): void {
    this.listeners = {}
  }
}
