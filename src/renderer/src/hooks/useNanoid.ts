/** Tiny ID generator — avoids adding the nanoid package dependency. */
export function nanoid(size = 10): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let result = ''
  const values = crypto.getRandomValues(new Uint8Array(size))
  for (let i = 0; i < size; i++) {
    result += chars[values[i] % chars.length]
  }
  return result
}
