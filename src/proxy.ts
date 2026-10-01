import { NextResponse, type NextRequest } from 'next/server'

import { pickLocale } from './i18n/negotiate'
import { buildCsp } from './lib/csp'

/**
 * - `/` → `/id`, atau `/en` / `/zh` bila browser memintanya lewat Accept-Language.
 * - Halaman publik: nonce + Content-Security-Policy per request dan X-Frame-Options.
 *   Admin (`/admin`) & API tidak melewati proxy ini.
 */
export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === '/') {
    const url = request.nextUrl.clone()
    url.pathname = `/${pickLocale(request.headers.get('accept-language'))}`
    return NextResponse.redirect(url, 307)
  }

  const nonce = Buffer.from(crypto.randomUUID()).toString('base64')
  const csp = buildCsp(nonce, {
    dev: process.env.NODE_ENV === 'development',
    plausibleSrc: process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN ? process.env.NEXT_PUBLIC_PLAUSIBLE_SRC : undefined,
    turnstile: Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY),
  })

  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-nonce', nonce)
  requestHeaders.set('Content-Security-Policy', csp)

  const response = NextResponse.next({ request: { headers: requestHeaders } })
  response.headers.set('Content-Security-Policy', csp)
  response.headers.set('X-Frame-Options', 'SAMEORIGIN')
  return response
}

export const config = {
  matcher: [
    {
      source:
        '/((?!api|admin|next/|_next/static|_next/image|brand/|favicon.ico|icon.png|apple-icon.png|sitemap.xml|robots.txt).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
}
