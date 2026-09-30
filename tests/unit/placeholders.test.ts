import { describe, expect, it } from 'vitest'

import { isPlaceholder, stripPlaceholders } from '@/seed/placeholders'

describe('isPlaceholder', () => {
  it('mengenali teks dalam kurung siku sebagai placeholder', () => {
    expect(isPlaceholder('[NOMOR TELEPON]')).toBe(true)
    expect(isPlaceholder('[EMAIL@DOMAIN]')).toBe(true)
    expect(isPlaceholder('  [待填写] ')).toBe(true)
    expect(isPlaceholder('[Tambahkan sejarah singkat perusahaan: tahun berdiri, kapasitas olah, dan visi.]')).toBe(true)
  })

  it('tidak menganggap teks biasa sebagai placeholder', () => {
    expect(isPlaceholder('ISCC EU / Non-ISCC')).toBe(false)
    expect(isPlaceholder('Nomor [lama] diganti')).toBe(false)
    expect(isPlaceholder('')).toBe(false)
  })
})

describe('stripPlaceholders', () => {
  it('mengosongkan placeholder di objek bersarang dan mencatat path-nya', () => {
    const found: string[] = []
    const result = stripPlaceholders(
      {
        telepon: '[NOMOR TELEPON]',
        nama: 'BIOSOIL',
        spesifikasi: [
          { label: 'FFA', nilai: '[ISI SPESIFIKASI]' },
          { label: 'Sertifikasi', nilai: 'ISCC EU / Non-ISCC' },
        ],
        foto: 12,
      },
      (path) => found.push(path),
    )

    expect(result).toEqual({
      telepon: '',
      nama: 'BIOSOIL',
      spesifikasi: [
        { label: 'FFA', nilai: '' },
        { label: 'Sertifikasi', nilai: 'ISCC EU / Non-ISCC' },
      ],
      foto: 12,
    })
    expect(found).toEqual(['telepon', 'spesifikasi.0.nilai'])
  })
})
