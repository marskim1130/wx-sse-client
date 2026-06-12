export class SSEBuffer {
  private buffer = ''

  append(text: string): string[] {
    this.buffer += text
    const parts = this.buffer.split(/\r?\n\r?\n/)
    this.buffer = parts.pop() || ''
    return parts.filter(block => block.trim().length > 0)
  }

  clear(): void {
    this.buffer = ''
  }
}
