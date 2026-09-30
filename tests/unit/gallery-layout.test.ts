import { describe, expect, it } from 'vitest'

import { packGallery, tileSpans, type TileInput } from '@/lib/gallery-layout'

// Urutan & ukuran dari content/gallery.json
const extract: TileInput = { ukuran: 'wide-tall', kolom: '2' }
const plant: TileInput = { ukuran: 'tall' }
const lab: TileInput = { ukuran: 'normal' }
const sbe: TileInput = { ukuran: 'normal' }
const bricks: TileInput = { ukuran: 'wide', kolom: '2' }
const dobe: TileInput = { ukuran: 'normal' }
const fleet: TileInput = { ukuran: 'normal' }
const warehouse: TileInput = { ukuran: 'wide', kolom: '3' }
const beaker: TileInput = { ukuran: 'normal' }

const holes = (placements: { col: number; row: number; colSpan: number; rowSpan: number }[], columns: number) => {
  const rows = Math.max(...placements.map((p) => p.row + p.rowSpan - 1))
  const filled = new Set<string>()
  for (const p of placements)
    for (let r = p.row; r < p.row + p.rowSpan; r++) for (let c = p.col; c < p.col + p.colSpan; c++) filled.add(`${r}:${c}`)
  const empty: string[] = []
  for (let r = 1; r <= rows; r++) for (let c = 1; c <= columns; c++) if (!filled.has(`${r}:${c}`)) empty.push(`${r}:${c}`)
  return empty
}

describe('tileSpans', () => {
  it('desktop memakai kolom & baris penuh', () => {
    expect(tileSpans(extract, 'desktop')).toEqual({ colSpan: 2, rowSpan: 2 })
    expect(tileSpans(warehouse, 'desktop')).toEqual({ colSpan: 3, rowSpan: 1 })
    expect(tileSpans(plant, 'desktop')).toEqual({ colSpan: 1, rowSpan: 2 })
  })

  it('mobile: lebar maks. 2 kolom, tile besar jadi 1 baris (sesuai mockup)', () => {
    expect(tileSpans(extract, 'mobile')).toEqual({ colSpan: 2, rowSpan: 1 })
    expect(tileSpans(warehouse, 'mobile')).toEqual({ colSpan: 2, rowSpan: 1 })
    expect(tileSpans(plant, 'mobile')).toEqual({ colSpan: 1, rowSpan: 2 })
  })
})

describe('packGallery', () => {
  it('dengan foto armada, susunan desktop sama persis dengan mockup (4 baris, tanpa celah)', () => {
    const tiles = [extract, plant, lab, sbe, bricks, dobe, fleet, warehouse, beaker]
    const placed = packGallery(tiles.map((t) => tileSpans(t, 'desktop')), 4)
    expect(placed).toEqual([
      { col: 1, row: 1, colSpan: 2, rowSpan: 2 },
      { col: 3, row: 1, colSpan: 1, rowSpan: 2 },
      { col: 4, row: 1, colSpan: 1, rowSpan: 1 },
      { col: 4, row: 2, colSpan: 1, rowSpan: 1 },
      { col: 1, row: 3, colSpan: 2, rowSpan: 1 },
      { col: 3, row: 3, colSpan: 1, rowSpan: 1 },
      { col: 4, row: 3, colSpan: 1, rowSpan: 1 },
      { col: 1, row: 4, colSpan: 3, rowSpan: 1 },
      { col: 4, row: 4, colSpan: 1, rowSpan: 1 },
    ])
  })

  it('tanpa foto armada, desktop tetap tanpa celah', () => {
    const tiles = [extract, plant, lab, sbe, bricks, dobe, warehouse, beaker]
    const placed = packGallery(tiles.map((t) => tileSpans(t, 'desktop')), 4)
    expect(holes(placed, 4)).toEqual([])
    // Tile terakhir yang muat mengisi celah; gudang melebar menutup sisa baris.
    expect(placed[7]).toEqual({ col: 4, row: 3, colSpan: 1, rowSpan: 1 })
    expect(placed[6]).toEqual({ col: 1, row: 4, colSpan: 4, rowSpan: 1 })
  })

  it('tanpa foto armada, mobile 2 kolom tanpa celah', () => {
    const tiles = [extract, plant, lab, sbe, bricks, dobe, warehouse, beaker]
    const placed = packGallery(tiles.map((t) => tileSpans(t, 'mobile')), 2)
    expect(holes(placed, 2)).toEqual([])
  })

  it('satu foto tersisa di baris terakhir dilebarkan memenuhi baris', () => {
    const placed = packGallery([{ colSpan: 1, rowSpan: 1 }], 2)
    expect(placed).toEqual([{ col: 1, row: 1, colSpan: 2, rowSpan: 1 }])
  })

  it('kolom lebih lebar dari grid dipotong ke lebar grid', () => {
    const placed = packGallery([{ colSpan: 3, rowSpan: 1 }], 2)
    expect(placed).toEqual([{ col: 1, row: 1, colSpan: 2, rowSpan: 1 }])
  })

  it('daftar kosong menghasilkan daftar kosong', () => {
    expect(packGallery([], 4)).toEqual([])
  })
})
