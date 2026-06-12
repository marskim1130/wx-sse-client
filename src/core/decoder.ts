export function utf8Decode(uint8: Uint8Array): string {
  let result = ''
  let index = 0

  while (index < uint8.length) {
    const byte1 = uint8[index]
    let charCode = byte1

    if (byte1 <= 0x7f) {
      index += 1
    } else if (byte1 >= 0xc0 && byte1 <= 0xdf && index + 1 < uint8.length) {
      charCode = ((byte1 & 0x1f) << 6) | (uint8[index + 1] & 0x3f)
      index += 2
    } else if (byte1 >= 0xe0 && byte1 <= 0xef && index + 2 < uint8.length) {
      charCode = ((byte1 & 0x0f) << 12) | ((uint8[index + 1] & 0x3f) << 6) | (uint8[index + 2] & 0x3f)
      index += 3
    } else if (byte1 >= 0xf0 && byte1 <= 0xf7 && index + 3 < uint8.length) {
      charCode = ((byte1 & 0x07) << 18) | ((uint8[index + 1] & 0x3f) << 12) | ((uint8[index + 2] & 0x3f) << 6) | (uint8[index + 3] & 0x3f)
      index += 4
    } else {
      index += 1
      continue
    }

    result += charCode > 0xFFFF ? String.fromCodePoint(charCode) : String.fromCharCode(charCode)
  }

  return result
}

export function decodeChunk(data: string | ArrayBuffer): string {
  if (typeof data === 'string') return data

  const uint8 = new Uint8Array(data)
  try {
    return new TextDecoder('utf-8').decode(uint8)
  } catch {
    return utf8Decode(uint8)
  }
}
