import { createSSEClient, createWxSSEClient, createBrowserSSEClient } from '../src/index'

describe('createSSEClient', () => {
  test('creates client with browser adapter in browser environment', () => {
    ;(global as any).window = {}
    ;(global as any).EventSource = jest.fn()

    const client = createSSEClient({
      baseUrl: 'https://api.example.com',
      getToken: () => 'token',
      getSseId: () => 'id',
    })

    expect(client).toBeDefined()

    delete (global as any).window
    delete (global as any).EventSource
  })

  test('throws error in unknown environment', () => {
    delete (global as any).window
    delete (global as any).wx
    delete (global as any).EventSource

    expect(() =>
      createSSEClient({
        baseUrl: 'https://api.example.com',
        getToken: () => 'token',
        getSseId: () => 'id',
      })
    ).toThrow('Unable to detect environment')
  })
})

describe('createWxSSEClient', () => {
  test('creates client with wx adapter', () => {
    const mockWxRequest = jest.fn()
    const client = createWxSSEClient({
      baseUrl: 'https://api.example.com',
      getToken: () => 'token',
      getSseId: () => 'id',
      wxRequest: mockWxRequest,
    })

    expect(client).toBeDefined()
  })
})

describe('createBrowserSSEClient', () => {
  test('creates client with browser adapter', () => {
    const client = createBrowserSSEClient({
      baseUrl: 'https://api.example.com',
      getToken: () => 'token',
      getSseId: () => 'id',
    })

    expect(client).toBeDefined()
  })
})
