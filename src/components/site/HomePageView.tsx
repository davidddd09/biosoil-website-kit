import type { Metadata } from 'next'
import { draftMode } from 'next/headers'

import { About } from '@/components/sections/About'
import { Compliance } from '@/components/sections/Compliance'
import { Contact } from '@/components/sections/Contact'
import { DobeBand } from '@/components/sections/DobeBand'
import { GallerySection } from '@/components/sections/GallerySection'
import { Hero } from '@/components/sections/Hero'
import { Partnership } from '@/components/sections/Partnership'
import { Process } from '@/components/sections/Process'
import { Products } from '@/components/sections/Products'
import { Transport } from '@/components/sections/Transport'
import { SiteFooter } from '@/components/site/SiteFooter'
import { PreviewBar } from '@/components/site/PreviewBar'
import { SiteHeader } from '@/components/site/SiteHeader'
import { localeLabels, locales, type Locale } from '@/i18n/config'
import { asMedia, getSiteData } from '@/lib/cms'
import { jsonLdString, languageAlternates, ogImageUrl, organizationJsonLd, siteUrl } from '@/lib/seo'

import { submitContact } from '@/lib/actions/contact'

const OG_LOCALE = { id: 'id_ID', en: 'en_US', zh: 'zh_CN' } as const

/** Metadata halaman utama per locale (judul, deskripsi, OG, hreflang) dari Pengaturan Situs → SEO. */
export async function homeMetadata(locale: Locale): Promise<Metadata> {
  const { settings } = await getSiteData(locale)
  const title = settings.seo?.judul || settings.namaMerek || 'BIOSOIL'
  const description = settings.seo?.deskripsi || undefined
  const image = ogImageUrl(asMedia(settings.seo?.ogImage))

  return {
    metadataBase: new URL(siteUrl()),
    title,
    description,
    alternates: { canonical: `/${locale}`, languages: languageAlternates() },
    openGraph: {
      type: 'website',
      url: `/${locale}`,
      siteName: settings.namaMerek ?? 'BIOSOIL',
      title,
      description,
      locale: OG_LOCALE[locale],
      alternateLocale: locales.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      images: image ? [image] : undefined,
    },
    twitter: { card: image ? 'summary_large_image' : 'summary', title, description, images: image ? [image.url] : undefined },
    formatDetection: { telephone: false, email: false, address: false },
    other: { 'content-language': localeLabels[locale].htmlLang },
  }
}

/** Halaman one-page lengkap untuk satu locale (dipakai rute /id, /en, dan /zh). */
export async function HomePageView({ locale }: { locale: Locale }) {
  const { isEnabled: draft } = await draftMode()
  const { home, settings, gallery, legal } = await getSiteData(locale, { draft })

  return (
    <>
      <a
        href="#konten"
        className="bg-leaf text-forest-900 sr-only z-50 rounded-[4px] px-4 py-3 font-semibold focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {settings.navigasi?.lewatiKonten}
      </a>
      <script
        type="application/ld+json"
        // JSON-LD bukan skrip yang dieksekusi; isi di-escape agar tidak bisa menutup tag.
        dangerouslySetInnerHTML={{ __html: jsonLdString(organizationJsonLd(settings, locale)) }}
      />
      <SiteHeader settings={settings} locale={locale} />
      <main id="konten" tabIndex={-1} className="outline-none">
        <Hero hero={home.hero} />
        <About data={home.tentang} />
        <Process data={home.proses} />
        <Products data={home.produk} />
        <DobeBand data={home.pitaDobe} />
        <Transport data={home.pengangkutan} />
        <Compliance data={home.kepatuhan} legal={legal} locale={locale} />
        <GallerySection data={home.galeri} items={gallery} />
        <Partnership data={home.kemitraan} />
        <Contact
          data={home.kontak}
          settings={settings}
          locale={locale}
          action={submitContact}
          turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || undefined}
        />
      </main>
      <SiteFooter settings={settings} contact={home.kontak} />
      {draft && <PreviewBar serverURL={process.env.NEXT_PUBLIC_SERVER_URL || ''} locale={locale} />}
    </>
  )
}
