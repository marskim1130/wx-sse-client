import { decodeChunk, utf8Decode } from '../../src/core/decoder'

describe('utf8Decode', () => {
  test('decodes ASCII', () => {
    const uint8 = new Uint8Array([72, 101, 108, 108, 111])
    expect(utf8Decode(uint8)).toBe('Hello')
  })

  test('decodes 2-byte UTF-8', () => {
    const uint8 = new Uint8Array([0xC3, 0xA9])
    expect(utf8Decode(uint8)).toBe('é')
  })

  test('decodes 3-byte UTF-8 (Chinese)', () => {
    const uint8 = new Uint8Array([0xE4, 0xBD, 0xA0])
    expect(utf8Decode(uint8)).toBe('你')
  })

  test('decodes 4-byte UTF-8 (emoji)', () => {
    const uint8 = new Uint8Array([0xF0, 0x9F, 0x8E, 0x89])
    expect(utf8Decode(uint8)).toBe('🎉')
  })
})

describe('decodeChunk', () => {
  test('returns string as-is', () => {
    expect(decodeChunk('hello')).toBe('hello')
  })

  test('decodes ArrayBuffer', () => {
    const buffer = new ArrayBuffer(5)
    const view = new Uint8Array(buffer)
    view.set([72, 101, 108, 108, 111])
    expect(decodeChunk(buffer)).toBe('Hello')
  })
})
