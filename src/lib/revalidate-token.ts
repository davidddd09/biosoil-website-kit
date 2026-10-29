import { createHash, timingSafeEqual } from 'node:crypto'

/**
 * Token untuk endpoint internal /next/revalidate, diturunkan dari PAYLOAD_SECRET
 * (secret aslinya tidak pernah dikirim lewat jaringan).
 */
export function revalidateToken(secret: string): string {
  return createHash('sha256').update(`${secret}:revalidate-cms`).digest('hex')
}

export function isValidRevalidateToken(token: string | null, secret: string | undefined): boolean {
  if (!token || !secret) return false
  const expected = Buffer.from(revalidateToken(secret))
  const given = Buffer.from(token)
  return given.length === expected.length && timingSafeEqual(given, expected)
}
