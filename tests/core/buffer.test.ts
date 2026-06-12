import { SSEBuffer } from '../../src/core/buffer'

describe('SSEBuffer', () => {
  let buffer: SSEBuffer

  beforeEach(() => {
    buffer = new SSEBuffer()
  })

  test('processes complete message', () => {
    const blocks = buffer.append('data: {"content":"hello"}\n\n')
    expect(blocks).toEqual(['data: {"content":"hello"}'])
  })

  test('buffers incomplete message', () => {
    const blocks = buffer.append('data: {"content":"hel')
    expect(blocks).toEqual([])
  })

  test('completes message on next append', () => {
    buffer.append('data: {"content":"hel')
    const blocks = buffer.append('lo"}\n\n')
    expect(blocks).toEqual(['data: {"content":"hello"}'])
  })

  test('handles multiple messages in one chunk', () => {
    const blocks = buffer.append('data: msg1\n\ndata: msg2\n\n')
    expect(blocks).toEqual(['data: msg1', 'data: msg2'])
  })

  test('handles CRLF line endings', () => {
    const blocks = buffer.append('data: msg1\r\n\r\n')
    expect(blocks).toEqual(['data: msg1'])
  })

  test('clear resets buffer', () => {
    buffer.append('data: incomplete')
    buffer.clear()
    const blocks = buffer.append('data: new\n\n')
    expect(blocks).toEqual(['data: new'])
  })
})
