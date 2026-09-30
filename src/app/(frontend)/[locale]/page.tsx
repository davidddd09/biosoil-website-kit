import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'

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
import { isLocale } from '@/i18n/config'
import { getSiteData } from '@/lib/cms'

import { submitContact } from './actions'

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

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
