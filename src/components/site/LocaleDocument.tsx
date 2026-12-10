import { headers } from 'next/headers'
import Script from 'next/script'
import type { ReactNode } from 'react'

import { localeLabels, type Locale } from '@/i18n/config'

/** Dokumen HTML untuk satu locale: <html lang>, kelas font, dan skrip Plausible (opsional). */
export async function LocaleDocument({
  locale,
  fontClassName,
  children,
}: {
  locale: Locale
  fontClassName: string
  children: ReactNode
}) {
  const nonce = (await headers()).get('x-nonce') ?? undefined
  const plausibleDomain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN

  return (
    // data-scroll-behavior: Next.js 16 mematikan `scroll-behavior: smooth` (globals.css) selama pindah
    // halaman. Tanpa ini, ganti bahasa di bagian atas halaman tergulir mulus sampai footer.
    <html lang={localeLabels[locale].htmlLang} className={fontClassName} data-scroll-behavior="smooth">
      <body>
        {children}
        {/* Plausible: analitik tanpa cookie → tidak perlu banner persetujuan. */}
        {plausibleDomain && (
          <Script
            src={process.env.NEXT_PUBLIC_PLAUSIBLE_SRC || 'https://plausible.io/js/script.js'}
            data-domain={plausibleDomain}
            strategy="afterInteractive"
            nonce={nonce}
          />
        )}
      </body>
    </html>
  )
}
