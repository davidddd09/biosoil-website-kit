import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'

import { defaultLocale, isLocale } from '@/i18n/config'

/** Keluar dari mode pratinjau draf. */
export async function GET(request: Request) {
  const locale = new URL(request.url).searchParams.get('locale')
  const draft = await draftMode()
  draft.disable()
  redirect(`/${isLocale(locale) ? locale : defaultLocale}`)
}
