import { localeLabels, locales, type Locale } from '@/i18n/config'
import type { Media, SiteSetting } from '@/payload-types'

import { asMedia, has, localMediaPath } from './cms'

export const siteUrl = () => (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').replace(/\/$/, '')

/** Path media Payload → URL absolut di domain website. */
const absolute = (url: string) => {
  const path = localMediaPath(url)
  return path.startsWith('http') ? path : `${siteUrl()}${path}`
}

/** hreflang: id, en, zh-Hans + x-default (Indonesia). */
export function languageAlternates(): Record<string, string> {
  const languages: Record<string, string> = {}
  for (const locale of locales) languages[localeLabels[locale].htmlLang] = `${siteUrl()}/${locale}`
  languages['x-default'] = `${siteUrl()}/id`
  return languages
}

/** URL absolut gambar OG (ukuran 1200×630 bila tersedia). */
export function ogImageUrl(media: Media | null): { url: string; width: number; height: number; alt: string } | null {
  if (!media?.url) return null
  const og = media.sizes?.og
  if (og?.url && og.width && og.height) {
    return { url: absolute(og.url), width: og.width, height: og.height, alt: media.alt }
  }
  return { url: absolute(media.url), width: media.width ?? 1200, height: media.height ?? 630, alt: media.alt }
}

/** JSON-LD Organization dari Pengaturan Situs (hanya data yang terisi). */
export function organizationJsonLd(settings: SiteSetting, locale: Locale) {
  const logo = asMedia(settings.logoAsli)
  const address = [settings.alamatKantor, settings.alamatPabrik]
    .filter(has)
    .map((street) => ({ '@type': 'PostalAddress', streetAddress: street, addressCountry: 'ID' }))

  const contact: Record<string, unknown> = {
    '@type': 'ContactPoint',
    contactType: 'customer service',
    availableLanguage: ['Indonesian', 'English', 'Chinese'],
  }
  if (has(settings.telepon)) contact.telephone = settings.telepon
  if (has(settings.email)) contact.email = settings.email

  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: settings.namaPerusahaan,
    alternateName: settings.namaMerek,
    url: `${siteUrl()}/${locale}`,
    address,
  }
  if (logo?.url) data.logo = absolute(logo.url)
  if (has(settings.telepon)) data.telephone = settings.telepon
  if (has(settings.email)) data.email = settings.email
  if (contact.telephone || contact.email) data.contactPoint = [contact]
  if (has(settings.mapsKantor)) data.hasMap = settings.mapsKantor
  return data
}

/** JSON aman untuk <script type="application/ld+json"> (mencegah penutupan tag). */
export const jsonLdString = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c')
