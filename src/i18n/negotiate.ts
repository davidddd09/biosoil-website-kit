import { defaultLocale, type Locale } from './config'

/**
 * Memilih locale dari header Accept-Language.
 * Default `id`; hanya beralih ke `en`/`zh` bila bahasa itu lebih disukai daripada Indonesia.
 */
export function pickLocale(acceptLanguage: string | null | undefined): Locale {
  if (!acceptLanguage) return defaultLocale

  const ranked = acceptLanguage
    .split(',')
    .map((part, index) => {
      const [tag = '', ...params] = part.trim().toLowerCase().split(';')
      const qParam = params.find((p) => p.trim().startsWith('q='))
      const q = qParam ? Number.parseFloat(qParam.trim().slice(2)) : 1
      return { tag: tag.trim(), q: Number.isFinite(q) ? q : 0, index }
    })
    .filter((entry) => entry.tag && entry.q > 0)
    .sort((a, b) => b.q - a.q || a.index - b.index)

  for (const { tag } of ranked) {
    const primary = tag.split('-')[0]
    if (primary === 'id' || primary === 'in') return 'id'
    if (primary === 'en') return 'en'
    if (primary === 'zh') return 'zh'
  }

  return defaultLocale
}
