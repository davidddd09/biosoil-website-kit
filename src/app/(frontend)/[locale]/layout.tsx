import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'

import { isLocale, localeLabels } from '@/i18n/config'

import { fraunces, notoSansSC, notoSerifSC, plexSans } from '../fonts'
import '../globals.css'

// Dirender per permintaan; data CMS di-cache (tag `cms`) dan dibersihkan saat konten diubah di admin.
export const dynamic = 'force-dynamic'

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  const fontVars = [fraunces.variable, plexSans.variable]
  if (locale === 'zh') fontVars.push(notoSerifSC.variable, notoSansSC.variable)

  return (
    <html lang={localeLabels[locale].htmlLang} className={fontVars.join(' ')}>
      <body>{children}</body>
    </html>
  )
}
