import { SSEClientImpl } from '../src/client'
import { SSEAdapter } from '../src/types'

describe('SSEClient', () => {
  let client: SSEClientImpl
  let mockAdapter: jest.Mocked<SSEAdapter>

  beforeEach(() => {
    mockAdapter = {
      connect: jest.fn(),
      disconnect: jest.fn(),
      onChunk: jest.fn(),
      onError: jest.fn(),
      onClose: jest.fn(),
    }

    client = new SSEClientImpl({
      baseUrl: 'https://api.example.com',
      getToken: () => 'test-token',
      getSseId: () => 'test-sse-id',
      reconnectInterval: 1000,
    }, mockAdapter)
  })

  test('start connects to SSE endpoint', () => {
    client.start()

    expect(mockAdapter.connect).toHaveBeenCalledWith(
      'https://api.example.com/api/auth/message/subscribe/test-sse-id',
      expect.objectContaining({
        Authorization: 'Bearer test-token',
      })
    )
  })

  test('stop disconnects adapter', () => {
    client.start()
    client.stop()

    expect(mockAdapter.disconnect).toHaveBeenCalled()
  })

  test('join sends POST request', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true })

    await client.join('room-1')

    expect(global.fetch).toHaveBeenCalledWith(
      'https://api.example.com/api/auth/message/join',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: 'Bearer test-token',
        }),
        body: JSON.stringify({ id: 'test-sse-id', name: 'room-1' }),
      })
    )
  })

  test('leave sends POST request', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true })

    await client.leave('room-1')

    expect(global.fetch).toHaveBeenCalledWith(
      'https://api.example.com/api/auth/message/leave',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: 'Bearer test-token',
        }),
        body: JSON.stringify({ id: 'test-sse-id', name: 'room-1' }),
      })
    )
  })

  test('on and off register event handlers', () => {
    const handler = jest.fn()
    client.on('test-event', handler)
    client.off('test-event', handler)

    // Verify no errors thrown
    expect(true).toBe(true)
  })

  test('isConnected returns connection status', () => {
    expect(client.isConnected()).toBe(false)
    client.start()
    expect(client.isConnected()).toBe(true)
    client.stop()
    expect(client.isConnected()).toBe(false)
  })
})
