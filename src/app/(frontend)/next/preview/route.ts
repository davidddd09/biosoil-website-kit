import config from '@payload-config'
import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

import { defaultLocale, isLocale } from '@/i18n/config'

/**
 * Masuk mode pratinjau draf (dipakai Live Preview admin). Hanya untuk pengguna admin yang login:
 * cookie sesi Payload diperiksa sebelum draft mode Next.js diaktifkan.
 */
export async function GET(request: Request) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: request.headers })
  if (!user) {
    return new Response('Pratinjau hanya untuk pengguna admin yang sudah login.', { status: 403 })
  }

  const locale = new URL(request.url).searchParams.get('locale')
  const draft = await draftMode()
  draft.enable()
  redirect(`/${isLocale(locale) ? locale : defaultLocale}`)
}
