import { EventEmitter } from '../../src/core/events'

describe('EventEmitter', () => {
  let emitter: EventEmitter

  beforeEach(() => {
    emitter = new EventEmitter()
  })

  test('calls handler on emit', () => {
    const handler = jest.fn()
    emitter.on('test', handler)
    emitter.emit('test', { data: 'hello' })
    expect(handler).toHaveBeenCalledWith({ data: 'hello' })
  })

  test('supports multiple handlers', () => {
    const handler1 = jest.fn()
    const handler2 = jest.fn()
    emitter.on('test', handler1)
    emitter.on('test', handler2)
    emitter.emit('test', 'data')
    expect(handler1).toHaveBeenCalledWith('data')
    expect(handler2).toHaveBeenCalledWith('data')
  })

  test('removes specific handler', () => {
    const handler1 = jest.fn()
    const handler2 = jest.fn()
    emitter.on('test', handler1)
    emitter.on('test', handler2)
    emitter.off('test', handler1)
    emitter.emit('test', 'data')
    expect(handler1).not.toHaveBeenCalled()
    expect(handler2).toHaveBeenCalledWith('data')
  })

  test('handles missing event gracefully', () => {
    expect(() => emitter.emit('nonexistent', 'data')).not.toThrow()
  })

  test('handles removing non-existent handler', () => {
    expect(() => emitter.off('test', jest.fn())).not.toThrow()
  })

  test('cleans up empty event arrays', () => {
    const handler = jest.fn()
    emitter.on('test', handler)
    emitter.off('test', handler)
    emitter.emit('test', 'data')
    expect(handler).not.toHaveBeenCalled()
  })
})
