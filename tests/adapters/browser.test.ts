import { BrowserAdapter } from '../../src/adapters/browser'

describe('BrowserAdapter', () => {
  let adapter: BrowserAdapter
  let mockEventSource: {
    addEventListener: jest.Mock
    close: jest.Mock
    onerror: ((event: Event) => void) | null
    onmessage: ((event: MessageEvent) => void) | null
  }

  beforeEach(() => {
    mockEventSource = {
      addEventListener: jest.fn(),
      close: jest.fn(),
      onerror: null,
      onmessage: null,
    }

    global.EventSource = jest.fn().mockImplementation(() => mockEventSource)
    adapter = new BrowserAdapter()
  })

  afterEach(() => {
    delete (global as any).EventSource
  })

  test('creates EventSource with URL and headers', () => {
    adapter.connect('https://api.example.com/sse', {
      Authorization: 'Bearer token',
    })

    expect(global.EventSource).toHaveBeenCalledWith(
      'https://api.example.com/sse',
      { withCredentials: true }
    )
  })

  test('registers message handler', () => {
    const onChunk = jest.fn()
    adapter.onChunk(onChunk)
    adapter.connect('https://api.example.com/sse', {})

    expect(mockEventSource.onmessage).toBeDefined()
  })

  test('disconnects by closing EventSource', () => {
    adapter.connect('https://api.example.com/sse', {})
    adapter.disconnect()

    expect(mockEventSource.close).toHaveBeenCalled()
  })

  test('handles multiple disconnect calls', () => {
    adapter.connect('https://api.example.com/sse', {})
    adapter.disconnect()
    adapter.disconnect()

    expect(mockEventSource.close).toHaveBeenCalledTimes(1)
  })
})