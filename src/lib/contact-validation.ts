import { z } from 'zod'

import { CONTACT_ROLES, type ContactRole } from '@/collections/ContactSubmissions'
import { defaultLocale, isLocale, type Locale } from '@/i18n/config'

import type { ContactFieldError } from './contact'

const text = (max: number) =>
  z
    .string()
    .trim()
    .transform((v) => v.slice(0, max))

const schema = z.object({
  nama: text(120).pipe(z.string().min(1, 'required')),
  perusahaan: text(160),
  email: text(200).pipe(z.string().min(1, 'required').pipe(z.email('email'))),
  pesan: text(5000).pipe(z.string().min(1, 'required')),
})

export type ContactInput = z.infer<typeof schema> & { peran: ContactRole; locale: Locale }

type Result =
  | { ok: true; data: ContactInput }
  | { ok: false; fieldErrors: Partial<Record<'nama' | 'perusahaan' | 'email' | 'pesan', ContactFieldError>> }

const str = (fd: FormData, key: string) => {
  const v = fd.get(key)
  return typeof v === 'string' ? v : ''
}

/** Validasi data formulir kontak. Pesan error berupa kode; teksnya (3 bahasa) diambil dari CMS di klien. */
export function validateContact(fd: FormData): Result {
  const parsed = schema.safeParse({
    nama: str(fd, 'nama'),
    perusahaan: str(fd, 'perusahaan'),
    email: str(fd, 'email'),
    pesan: str(fd, 'pesan'),
  })

  if (!parsed.success) {
    const fieldErrors: Partial<Record<'nama' | 'perusahaan' | 'email' | 'pesan', ContactFieldError>> = {}
    for (const issue of parsed.error.issues) {
      const field = issue.path[0] as keyof typeof fieldErrors
      if (!fieldErrors[field]) fieldErrors[field] = issue.message === 'email' ? 'email' : 'required'
    }
    return { ok: false, fieldErrors }
  }

  const peran = str(fd, 'peran')
  const locale = str(fd, 'locale')
  return {
    ok: true,
    data: {
      ...parsed.data,
      peran: (CONTACT_ROLES as readonly string[]).includes(peran) ? (peran as ContactRole) : 'other',
      locale: isLocale(locale) ? locale : defaultLocale,
    },
  }
}
