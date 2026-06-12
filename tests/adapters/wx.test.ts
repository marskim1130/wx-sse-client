import { WxAdapter } from '../../src/adapters/wx'
import { WxRequest } from '../../src/types'

describe('WxAdapter', () => {
  let adapter: WxAdapter
  let mockRequest: jest.MockedFunction<WxRequest>
  let mockTask: {
    abort: jest.Mock
    onChunkReceived: jest.Mock
    onError: jest.Mock
    onHeadersReceived: jest.Mock
  }

  beforeEach(() => {
    mockTask = {
      abort: jest.fn(),
      onChunkReceived: jest.fn(),
      onError: jest.fn(),
      onHeadersReceived: jest.fn(),
    }
    mockRequest = jest.fn().mockReturnValue(mockTask)
    adapter = new WxAdapter(mockRequest)
  })

  test('connects with correct parameters', () => {
    adapter.connect('https://api.example.com/sse', {
      Authorization: 'Bearer token',
    })

    expect(mockRequest).toHaveBeenCalledWith(expect.objectContaining({
      url: 'https://api.example.com/sse',
      method: 'GET',
      enableChunked: true,
      responseType: 'arraybuffer',
      header: expect.objectContaining({
        Accept: 'text/event-stream',
        Authorization: 'Bearer token',
      }),
    }))
  })

  test('registers chunk callback', () => {
    const onChunk = jest.fn()
    adapter.onChunk(onChunk)
    adapter.connect('https://api.example.com/sse', {})

    expect(mockTask.onChunkReceived).toHaveBeenCalled()
  })

  test('disconnects by aborting task', () => {
    adapter.connect('https://api.example.com/sse', {})
    adapter.disconnect()

    expect(mockTask.abort).toHaveBeenCalled()
  })

  test('handles multiple disconnect calls', () => {
    adapter.connect('https://api.example.com/sse', {})
    adapter.disconnect()
    adapter.disconnect()

    expect(mockTask.abort).toHaveBeenCalledTimes(1)
  })
})
