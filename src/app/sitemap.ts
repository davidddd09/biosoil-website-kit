import type { MetadataRoute } from 'next'

import { localeLabels, locales } from '@/i18n/config'
import { siteUrl } from '@/lib/seo'

// Dibaca saat runtime agar memakai domain produksi dari env.
export const dynamic = 'force-dynamic'

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl()
  const languages = Object.fromEntries(locales.map((l) => [localeLabels[l].htmlLang, `${base}/${l}`]))
  return locales.map((locale) => ({
    url: `${base}/${locale}`,
    changeFrequency: 'monthly',
    priority: locale === 'id' ? 1 : 0.8,
    alternates: { languages },
  }))
}
