import { describe, expect, it } from 'vitest'

import { formatDate, objectPosition, telUrl, whatsappUrl } from '@/lib/format'

describe('formatDate', () => {
  it('memformat tanggal ISCC per bahasa tanpa bergeser hari', () => {
    const iso = '2027-06-02T12:00:00.000Z'
    expect(formatDate(iso, 'id')).toBe('2 Juni 2027')
    expect(formatDate(iso, 'en')).toBe('2 June 2027')
    expect(formatDate(iso, 'zh')).toBe('2027年6月2日')
  })

  it('tanggal tengah malam UTC tetap hari yang sama di WIB', () => {
    expect(formatDate('2027-06-02T00:00:00.000Z', 'id')).toBe('2 Juni 2027')
  })
})

describe('whatsappUrl', () => {
  it('mengubah nomor lokal & internasional ke wa.me', () => {
    expect(whatsappUrl('+62 812-3456-7890')).toBe('https://wa.me/6281234567890')
    expect(whatsappUrl('0812 3456 7890')).toBe('https://wa.me/6281234567890')
  })

  it('kosong atau terlalu pendek → null', () => {
    expect(whatsappUrl('')).toBeNull()
    expect(whatsappUrl(null)).toBeNull()
    expect(whatsappUrl('123')).toBeNull()
  })
})

describe('telUrl', () => {
  it('menghapus spasi & tanda hubung', () => {
    expect(telUrl('+62 765 123-456')).toBe('tel:+62765123456')
  })
})

describe('objectPosition', () => {
  it('memakai override yang valid, jika tidak memakai titik fokus media', () => {
    expect(objectPosition({ focalX: 44, focalY: 50 }, '50% 58%')).toBe('50% 58%')
    expect(objectPosition({ focalX: 44, focalY: 50 }, '')).toBe('44% 50%')
    expect(objectPosition({ focalX: 44, focalY: 50 }, 'tengah')).toBe('44% 50%')
    expect(objectPosition(null)).toBe('50% 50%')
  })
})
