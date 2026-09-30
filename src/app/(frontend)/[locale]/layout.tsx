import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'

import { isLocale, localeLabels, locales } from '@/i18n/config'

import { fraunces, notoSansSC, notoSerifSC, plexSans } from '../fonts'
import '../globals.css'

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

  const fontVars = [fraunces.variable, plexSans.variable]
  if (locale === 'zh') fontVars.push(notoSerifSC.variable, notoSansSC.variable)

  return (
    <html lang={localeLabels[locale].htmlLang} className={fontVars.join(' ')}>
      <body>{children}</body>
    </html>
  )
}
