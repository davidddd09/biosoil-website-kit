import { NextResponse, type NextRequest } from 'next/server'

import { pickLocale } from './i18n/negotiate'

// `/` → `/id`, atau `/en` / `/zh` bila browser memintanya lewat Accept-Language.
export function proxy(request: NextRequest) {
  const locale = pickLocale(request.headers.get('accept-language'))
  const url = request.nextUrl.clone()
  url.pathname = `/${locale}`
  return NextResponse.redirect(url, 307)
}

export const config = {
  matcher: ['/'],
}
