import { describe, expect, it } from 'vitest'

import { validateContact } from '@/lib/contact-validation'
import { createRateLimiter } from '@/lib/rate-limit'

const form = (values: Record<string, string>) => {
  const fd = new FormData()
  for (const [k, v] of Object.entries(values)) fd.set(k, v)
  return fd
}

const valid = { nama: 'Budi', perusahaan: 'PT Refinery', email: 'budi@example.com', peran: 'refinery', pesan: 'Halo', locale: 'id' }

describe('validateContact', () => {
  it('menerima data lengkap dan merapikan spasi', () => {
    const result = validateContact(form({ ...valid, nama: '  Budi  ' }))
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.data).toMatchObject({ nama: 'Budi', email: 'budi@example.com', peran: 'refinery', locale: 'id' })
  })

  it('perusahaan boleh kosong', () => {
    expect(validateContact(form({ ...valid, perusahaan: '' })).ok).toBe(true)
  })

  it('field wajib kosong → kode "required", email salah → kode "email"', () => {
    const result = validateContact(form({ ...valid, nama: ' ', pesan: '', email: 'bukan-email' }))
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.fieldErrors).toEqual({ nama: 'required', pesan: 'required', email: 'email' })
  })

  it('email kosong → "required"', () => {
    const result = validateContact(form({ ...valid, email: '' }))
    if (!result.ok) expect(result.fieldErrors).toEqual({ email: 'required' })
  })

  it('peran & locale tak dikenal diganti nilai aman', () => {
    const result = validateContact(form({ ...valid, peran: 'hacker', locale: 'fr' }))
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.data).toMatchObject({ peran: 'other', locale: 'id' })
  })

  it('teks terlalu panjang dipotong, tidak ditolak', () => {
    const result = validateContact(form({ ...valid, pesan: 'x'.repeat(6000) }))
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.data.pesan).toHaveLength(5000)
  })
})

describe('createRateLimiter', () => {
  it('membatasi jumlah percobaan per kunci dalam jendela waktu', () => {
    let now = 0
    const limiter = createRateLimiter({ max: 2, windowMs: 1000, now: () => now })
    expect(limiter.hit('1.1.1.1')).toBe(true)
    expect(limiter.hit('1.1.1.1')).toBe(true)
    expect(limiter.hit('1.1.1.1')).toBe(false)
    expect(limiter.hit('2.2.2.2')).toBe(true)
    now = 1001
    expect(limiter.hit('1.1.1.1')).toBe(true)
  })
})
