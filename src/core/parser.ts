import { ParsedSSEBlock } from '../types'

export function parseSSEBlock(block: string): ParsedSSEBlock | null {
  const eventLines: string[] = []
  const dataLines: string[] = []

  block.split(/\r?\n/).forEach((line) => {
    if (line.startsWith('event:')) {
      eventLines.push(line.replace(/^event:\s?/, ''))
    }
    if (line.startsWith('data:')) {
      dataLines.push(line.replace(/^data:\s?/, ''))
    }
  })

  const data = dataLines.join('\n').trim()
  if (!data) return null

  return {
    event: eventLines[0] || undefined,
    data,
  }
}
