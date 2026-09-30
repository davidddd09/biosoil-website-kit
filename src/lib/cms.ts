import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import { CMS_CACHE_TAG } from '@/hooks/revalidate'
import type { Locale } from '@/i18n/config'
import type { Gallery, Homepage, LegalDocument, Media, SiteSetting } from '@/payload-types'

export type SiteData = {
  home: Homepage
  settings: SiteSetting
  gallery: Gallery[]
  legal: LegalDocument[]
}

async function loadSiteData(locale: Locale, draft: boolean): Promise<SiteData> {
  const payload = await getPayload({ config })
  const common = { locale, fallbackLocale: 'id' as const, depth: 1 }

  const [home, settings, gallery, legal] = await Promise.all([
    payload.findGlobal({ slug: 'homepage', ...common, draft }),
    payload.findGlobal({ slug: 'site-settings', ...common }),
    payload.find({
      collection: 'gallery',
      ...common,
      where: { tampil: { equals: true }, foto: { exists: true } },
      sort: 'urutan',
      limit: 100,
      pagination: false,
    }),
    payload.find({
      collection: 'legal-documents',
      ...common,
      depth: 0,
      where: { tampil: { equals: true } },
      sort: 'urutan',
      limit: 200,
      pagination: false,
    }),
  ])

  return { home, settings, gallery: gallery.docs, legal: legal.docs }
}

const cachedSiteData = unstable_cache((locale: Locale) => loadSiteData(locale, false), ['site-data'], {
  tags: [CMS_CACHE_TAG],
})

/** Data halaman untuk satu locale. Versi publik di-cache sampai ada perubahan di admin; draf tidak di-cache. */
export function getSiteData(locale: Locale, { draft = false } = {}): Promise<SiteData> {
  return draft ? loadSiteData(locale, true) : cachedSiteData(locale)
}

/**
 * Relasi upload yang sudah dipopulasi (depth ≥ 1) → Media; id mentah / kosong → null.
 * URL file Payload (`http://host/api/media/file/x.jpg`) dijadikan path relatif agar
 * dioptimasi `next/image` sebagai gambar lokal, di domain mana pun situs berjalan.
 */
export function asMedia(value: number | Media | null | undefined): Media | null {
  if (!value || typeof value !== 'object' || !value.url) return null
  return { ...value, url: localMediaPath(value.url) }
}

export function localMediaPath(url: string): string {
  try {
    const parsed = new URL(url, 'http://placeholder.local')
    if (parsed.pathname.startsWith('/api/media/')) return `${parsed.pathname}${parsed.search}`
  } catch {
    // biarkan apa adanya
  }
  return url
}

/** Teks yang tidak kosong setelah dipangkas. */
export function has(value: string | null | undefined): value is string {
  return typeof value === 'string' && value.trim().length > 0
}
