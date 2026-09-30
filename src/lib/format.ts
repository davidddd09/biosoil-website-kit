import type { Locale } from '@/i18n/config'

const INTL_LOCALE: Record<Locale, string> = { id: 'id-ID', en: 'en-GB', zh: 'zh-CN' }

/** Tanggal berlaku dokumen, mis. "2 Juni 2027" / "2 June 2027" / "2027年6月2日" (zona waktu WIB). */
export function formatDate(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(iso))
}

/** Nomor telepon → tautan wa.me (hanya digit, awalan 0 diganti 62). Tidak valid → null. */
export function whatsappUrl(phone: string | null | undefined): string | null {
  if (!phone) return null
  let digits = phone.replace(/\D/g, '')
  if (digits.startsWith('0')) digits = `62${digits.slice(1)}`
  if (digits.length < 8) return null
  return `https://wa.me/${digits}`
}

/** Nomor telepon → tautan tel: */
export function telUrl(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}

/** "50% 58%" dari focalX/focalY Media, atau nilai override yang valid. */
export function objectPosition(
  media: { focalX?: number | null; focalY?: number | null } | null | undefined,
  override?: string | null,
): string {
  if (override && /^\s*\d{1,3}%\s+\d{1,3}%\s*$/.test(override)) return override.trim()
  const x = media?.focalX ?? 50
  const y = media?.focalY ?? 50
  return `${x}% ${y}%`
}
