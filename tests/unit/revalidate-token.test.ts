import { describe, expect, it } from 'vitest'

import { isValidRevalidateToken, revalidateToken } from '@/lib/revalidate-token'

describe('revalidate token', () => {
  const secret = 'a'.repeat(64)

  it('token benar diterima, tidak sama dengan secret aslinya', () => {
    const token = revalidateToken(secret)
    expect(token).not.toContain(secret)
    expect(isValidRevalidateToken(token, secret)).toBe(true)
  })

  it('token salah, kosong, atau secret kosong ditolak', () => {
    expect(isValidRevalidateToken(revalidateToken('lain'), secret)).toBe(false)
    expect(isValidRevalidateToken('', secret)).toBe(false)
    expect(isValidRevalidateToken(null, secret)).toBe(false)
    expect(isValidRevalidateToken(revalidateToken(''), undefined)).toBe(false)
  })
})
