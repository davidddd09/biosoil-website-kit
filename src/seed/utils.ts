const ID_MONTHS = [
  'januari',
  'februari',
  'maret',
  'april',
  'mei',
  'juni',
  'juli',
  'agustus',
  'september',
  'oktober',
  'november',
  'desember',
]

/**
 * "2 Juni 2027" → "2027-06-02T12:00:00.000Z". Jam 12 UTC supaya tanggal tidak bergeser
 * saat ditampilkan di zona waktu mana pun (WIB = UTC+7). Bukan tanggal → null.
 */
export function parseIndonesianDate(text: string): string | null {
  const match = /^\s*(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})\s*$/.exec(text)
  if (!match) return null
  const [, day, monthName, year] = match
  const month = ID_MONTHS.indexOf(monthName!.toLowerCase())
  if (month < 0) return null
  const date = new Date(Date.UTC(Number(year), month, Number(day), 12))
  if (date.getUTCDate() !== Number(day)) return null
  return date.toISOString()
}

type Json = unknown

/**
 * Payload menyimpan baris array dengan `id`. Saat mengisi locale kedua (en/zh), baris harus
 * memakai id yang sama agar teks terjemahan masuk ke baris yang sama, bukan menggantikan array.
 */
export function attachArrayIds<T>(incoming: T, existing: Json): T {
  if (Array.isArray(incoming)) {
    const existingRows = Array.isArray(existing) ? existing : []
    return incoming.map((row, index) => {
      const match = existingRows[index] as Record<string, unknown> | undefined
      const merged = attachArrayIds(row, match)
      if (match && typeof match === 'object' && 'id' in match && merged && typeof merged === 'object') {
        return { id: match.id, ...(merged as object) }
      }
      return merged
    }) as T
  }
  if (incoming && typeof incoming === 'object') {
    const source = existing && typeof existing === 'object' ? (existing as Record<string, unknown>) : {}
    const out: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(incoming)) {
      out[key] = attachArrayIds(value, source[key])
    }
    return out as T
  }
  return incoming
}
