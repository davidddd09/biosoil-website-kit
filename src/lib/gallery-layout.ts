export type TileInput = { ukuran?: string | null; kolom?: string | null }
export type Spans = { colSpan: number; rowSpan: number }
export type Placement = Spans & { col: number; row: number }

/** Ukuran tile per perangkat. Mobile (2 kolom): tile besar menjadi selebar layar × 1 baris, seperti mockup. */
export function tileSpans(tile: TileInput, device: 'desktop' | 'mobile'): Spans {
  const wide = tile.ukuran === 'wide' || tile.ukuran === 'wide-tall'
  const cols = wide ? Number(tile.kolom) || 2 : 1
  if (device === 'mobile') {
    return { colSpan: Math.min(cols, 2), rowSpan: tile.ukuran === 'tall' ? 2 : 1 }
  }
  return { colSpan: cols, rowSpan: tile.ukuran === 'tall' || tile.ukuran === 'wide-tall' ? 2 : 1 }
}

/**
 * Menyusun tile ke grid `columns` kolom (urutan dipertahankan, celah diisi tile berikutnya yang muat —
 * seperti `grid-auto-flow: dense`), lalu melebarkan tile di sebelah kiri celah yang tersisa agar tidak
 * ada lubang, mis. saat sebuah foto disembunyikan.
 */
export function packGallery(tiles: Spans[], columns: number): Placement[] {
  const grid: boolean[][] = []
  const isFree = (row: number, col: number) => !grid[row - 1]?.[col - 1]
  const occupy = (p: Placement) => {
    for (let r = p.row; r < p.row + p.rowSpan; r++) {
      grid[r - 1] ??= Array<boolean>(columns).fill(false)
      for (let c = p.col; c < p.col + p.colSpan; c++) grid[r - 1]![c - 1] = true
    }
  }
  const fits = (row: number, col: number, { colSpan, rowSpan }: Spans) => {
    if (col + colSpan - 1 > columns) return false
    for (let r = row; r < row + rowSpan; r++) for (let c = col; c < col + colSpan; c++) if (!isFree(r, c)) return false
    return true
  }

  const placements: Placement[] = tiles.map((tile) => {
    const spans = { colSpan: Math.min(Math.max(tile.colSpan, 1), columns), rowSpan: Math.max(tile.rowSpan, 1) }
    for (let row = 1; ; row++) {
      for (let col = 1; col <= columns; col++) {
        if (fits(row, col, spans)) {
          const placement = { col, row, ...spans }
          occupy(placement)
          return placement
        }
      }
    }
  })

  // Tutup celah: lebarkan tile di kiri celah (semua baris tile itu harus kosong di kolom celah).
  const lastRow = grid.length
  let changed = true
  while (changed) {
    changed = false
    for (let row = 1; row <= lastRow; row++) {
      for (let col = 1; col <= columns; col++) {
        if (!isFree(row, col)) continue
        const left = placements.find(
          (p) => p.col + p.colSpan === col && row >= p.row && row < p.row + p.rowSpan,
        )
        const right = placements.find((p) => p.col === col + 1 && row >= p.row && row < p.row + p.rowSpan)
        const target = left ?? right
        if (!target) continue
        let allFree = true
        for (let r = target.row; r < target.row + target.rowSpan; r++) if (!isFree(r, col)) allFree = false
        if (!allFree) continue
        if (target === right) target.col -= 1
        target.colSpan += 1
        occupy(target)
        changed = true
      }
    }
  }

  return placements
}
