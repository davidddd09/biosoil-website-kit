import { describe, expect, it } from 'vitest'

import { attachArrayIds, parseIndonesianDate } from '@/seed/utils'

describe('parseIndonesianDate', () => {
  it('mengubah tanggal berbahasa Indonesia menjadi ISO (siang UTC agar aman zona waktu)', () => {
    expect(parseIndonesianDate('2 Juni 2027')).toBe('2027-06-02T12:00:00.000Z')
    expect(parseIndonesianDate('17 Agustus 2030')).toBe('2030-08-17T12:00:00.000Z')
  })

  it('mengembalikan null untuk teks yang bukan tanggal', () => {
    expect(parseIndonesianDate('Selama perusahaan berdiri')).toBeNull()
    expect(parseIndonesianDate('31 Februarii 2027')).toBeNull()
  })
})

describe('attachArrayIds', () => {
  it('menyalin id baris array dari dokumen yang sudah ada, termasuk array bersarang di group', () => {
    const existing = {
      statistik: [
        { id: 'a', nilai: '≤ 3%' },
        { id: 'b', nilai: '20–40%' },
      ],
      produk1: { spesifikasi: [{ id: 's1', label: 'FFA' }] },
    }
    const incoming = {
      statistik: [{ nilai: '≤ 3%' }, { nilai: '20–40%' }, { nilai: 'baru' }],
      produk1: { spesifikasi: [{ label: 'FFA (en)' }] },
      judul: 'Title',
    }

    expect(attachArrayIds(incoming, existing)).toEqual({
      statistik: [{ id: 'a', nilai: '≤ 3%' }, { id: 'b', nilai: '20–40%' }, { nilai: 'baru' }],
      produk1: { spesifikasi: [{ id: 's1', label: 'FFA (en)' }] },
      judul: 'Title',
    })
  })
})
