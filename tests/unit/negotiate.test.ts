import { describe, expect, it } from 'vitest'

import { pickLocale } from '@/i18n/negotiate'

describe('pickLocale', () => {
  it('default ke id bila header kosong', () => {
    expect(pickLocale(null)).toBe('id')
    expect(pickLocale('')).toBe('id')
  })

  it('memilih en / zh sesuai preferensi tertinggi', () => {
    expect(pickLocale('en-US,en;q=0.9')).toBe('en')
    expect(pickLocale('zh-CN,zh;q=0.9,en;q=0.8')).toBe('zh')
    expect(pickLocale('zh-TW')).toBe('zh')
  })

  it('tetap id bila Indonesia lebih disukai', () => {
    expect(pickLocale('id-ID,id;q=0.9,en;q=0.8')).toBe('id')
    expect(pickLocale('en;q=0.5,id;q=0.9')).toBe('id')
  })

  it('melewati bahasa yang tidak didukung dan mengabaikan q=0', () => {
    expect(pickLocale('fr-FR,fr;q=0.9,en;q=0.8')).toBe('en')
    expect(pickLocale('en;q=0,zh;q=0.5')).toBe('zh')
    expect(pickLocale('de,fr')).toBe('id')
  })
})
