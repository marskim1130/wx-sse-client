import { parseSSEBlock } from '../../src/core/parser'

describe('parseSSEBlock', () => {
  test('parses simple data message', () => {
    const block = 'data: {"content":"hello"}'
    const result = parseSSEBlock(block)
    expect(result).toEqual({
      data: '{"content":"hello"}',
    })
  })

  test('parses event and data', () => {
    const block = 'event: chat\ndata: {"content":"hello"}'
    const result = parseSSEBlock(block)
    expect(result).toEqual({
      event: 'chat',
      data: '{"content":"hello"}',
    })
  })

  test('parses multi-line data', () => {
    const block = 'data: line1\ndata: line2'
    const result = parseSSEBlock(block)
    expect(result).toEqual({
      data: 'line1\nline2',
    })
  })

  test('returns null for empty data', () => {
    const block = 'event: chat'
    const result = parseSSEBlock(block)
    expect(result).toBeNull()
  })

  test('handles CRLF line endings', () => {
    const block = 'event: chat\r\ndata: {"content":"hello"}'
    const result = parseSSEBlock(block)
    expect(result).toEqual({
      event: 'chat',
      data: '{"content":"hello"}',
    })
  })
})
