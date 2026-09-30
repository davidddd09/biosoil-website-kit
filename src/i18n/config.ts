export const locales = ['id', 'en', 'zh'] as const
export type Locale = (typeof locales)[number]
export const defaultLocale: Locale = 'id'

export const localeLabels: Record<Locale, { short: string; full: string; htmlLang: string }> = {
  id: { short: 'ID', full: 'Bahasa Indonesia', htmlLang: 'id' },
  en: { short: 'EN', full: 'English', htmlLang: 'en' },
  zh: { short: '中文', full: '中文（简体）', htmlLang: 'zh-Hans' },
}

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (locales as readonly string[]).includes(value)
}
