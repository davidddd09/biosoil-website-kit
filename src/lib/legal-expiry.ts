export const EXPIRY_WARNING_DAYS = 60

type Doc = { id: number | string; dokumen: string; berlakuSampai?: string | null }

const DAY = 24 * 60 * 60 * 1000
/** Tanggal kalender di zona WIB (UTC+7) sebagai jumlah hari sejak epoch. */
const wibDay = (date: Date) => Math.floor((date.getTime() + 7 * 60 * 60 * 1000) / DAY)

/**
 * Dokumen yang masa berlakunya berakhir ≤ 60 hari lagi (atau sudah lewat), paling mendesak dulu.
 * `daysLeft` negatif = sudah kedaluwarsa.
 */
export function expiringDocuments<T extends Doc>(
  docs: T[],
  now = new Date(),
): (T & { berlakuSampai: string; daysLeft: number })[] {
  const today = wibDay(now)
  return docs
    .filter((d): d is T & { berlakuSampai: string } => Boolean(d.berlakuSampai))
    .map((d) => ({ ...d, daysLeft: wibDay(new Date(d.berlakuSampai)) - today }))
    .filter((d) => d.daysLeft <= EXPIRY_WARNING_DAYS)
    .sort((a, b) => a.daysLeft - b.daysLeft)
}
