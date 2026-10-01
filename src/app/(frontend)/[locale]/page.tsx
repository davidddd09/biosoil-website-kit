import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { HomePageView, homeMetadata } from '@/components/site/HomePageView'
import { isLocale } from '@/i18n/config'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  return isLocale(locale) ? homeMetadata(locale) : {}
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  return <HomePageView locale={locale} />
}
