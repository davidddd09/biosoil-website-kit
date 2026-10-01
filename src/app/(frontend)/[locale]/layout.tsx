import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'

import { LocaleDocument } from '@/components/site/LocaleDocument'
import { isLocale, locales } from '@/i18n/config'

import { fraunces, frauncesItalic, plexSans } from '../fonts'
import '../globals.css'

// Dirender per permintaan; data CMS di-cache (tag `cms`) dan dibersihkan saat konten diubah di admin.
export const dynamic = 'force-dynamic'

// Hanya /id, /en, /zh; segmen lain = rute tak dikenal → halaman 404 global.
export const dynamicParams = false
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  return (
    <LocaleDocument locale={locale} fontClassName={`${fraunces.variable} ${frauncesItalic.variable} ${plexSans.variable}`}>
      {children}
    </LocaleDocument>
  )
}
