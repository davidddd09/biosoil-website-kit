import { describe, expect, it } from 'vitest'

import { expiringDocuments } from '@/lib/legal-expiry'

const iscc = { id: 7, dokumen: 'Sertifikat ISCC EU (RED III)', berlakuSampai: '2027-06-02T12:00:00.000Z' }
const permanent = { id: 1, dokumen: 'NIB', berlakuSampai: null }
const expired = { id: 9, dokumen: 'Izin lama', berlakuSampai: '2027-03-01T12:00:00.000Z' }

describe('expiringDocuments', () => {
  it('tidak ada peringatan bila masa berlaku masih > 60 hari (hari ini: 30 Sept 2026)', () => {
    expect(expiringDocuments([iscc, permanent], new Date('2026-09-30T03:00:00Z'))).toEqual([])
  })

  it('memperingatkan dokumen yang berakhir ≤ 60 hari lagi, termasuk yang sudah lewat, urut paling mendesak', () => {
    const result = expiringDocuments([iscc, permanent, expired], new Date('2027-04-10T03:00:00Z'))
    expect(result.map((d) => [d.id, d.daysLeft])).toEqual([
      [9, -40],
      [7, 53],
    ])
  })

  it('tepat 60 hari lagi masih diperingatkan; 61 hari tidak', () => {
    expect(expiringDocuments([iscc], new Date('2027-04-03T03:00:00Z'))).toHaveLength(1)
    expect(expiringDocuments([iscc], new Date('2027-04-02T03:00:00Z'))).toHaveLength(0)
  })

  it('hari terakhir berlaku = 0 hari lagi (zona WIB)', () => {
    expect(expiringDocuments([iscc], new Date('2027-06-01T20:00:00Z'))[0]?.daysLeft).toBe(0)
  })
})
