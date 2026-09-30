'use server'

import config from '@payload-config'
import { headers } from 'next/headers'
import { getPayload } from 'payload'

import type { ContactActionState } from '@/lib/contact'
import { contactNotificationEmail } from '@/lib/contact-email'
import { validateContact } from '@/lib/contact-validation'
import { createRateLimiter } from '@/lib/rate-limit'

const limiter = createRateLimiter({
  max: Number(process.env.CONTACT_RATE_LIMIT_MAX) || 5,
  windowMs: 10 * 60 * 1000,
})

function clientIp(h: Headers): string {
  return h.get('cf-connecting-ip') || h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'unknown'
}

async function verifyTurnstile(token: string, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) return true
  if (!token) return false
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
      signal: AbortSignal.timeout(8000),
    })
    const body = (await res.json()) as { success?: boolean }
    return body.success === true
  } catch {
    return false
  }
}

/** Formulir kontak: validasi → simpan ke Pesan Masuk → email notifikasi. */
export async function submitContact(_prev: ContactActionState, formData: FormData): Promise<ContactActionState> {
  // Honeypot terisi = bot. Pura-pura berhasil tanpa menyimpan apa pun.
  const honeypot = formData.get('website')
  if (typeof honeypot === 'string' && honeypot.trim() !== '') return { status: 'success' }

  const validation = validateContact(formData)
  if (!validation.ok) return { status: 'error', message: 'invalid', fieldErrors: validation.fieldErrors }

  const h = await headers()
  const ip = clientIp(h)
  if (!limiter.hit(ip)) return { status: 'error', message: 'rate' }

  const token = formData.get('cf-turnstile-response')
  if (!(await verifyTurnstile(typeof token === 'string' ? token : '', ip))) {
    return { status: 'error', message: 'failed' }
  }

  const payload = await getPayload({ config })
  const input = validation.data

  let submissionId: number | string
  try {
    const created = await payload.create({
      collection: 'contact-submissions',
      data: { ...input, emailTerkirim: false },
      overrideAccess: true,
    })
    submissionId = created.id
  } catch (error) {
    payload.logger.error({ err: error, msg: 'Gagal menyimpan pesan kontak' })
    return { status: 'error', message: 'failed' }
  }

  // Email notifikasi: kegagalan di sini tidak menggagalkan formulir — pesan sudah tersimpan di admin.
  try {
    const settings = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
    const to = settings.emailNotifikasi || settings.email || process.env.CONTACT_NOTIFY_TO
    if (!to) {
      payload.logger.warn('Email notifikasi formulir belum diatur (Pengaturan Situs → Kontak).')
    } else {
      const serverUrl = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
      const email = contactNotificationEmail(input, `${serverUrl}/admin/collections/contact-submissions/${submissionId}`)
      await payload.sendEmail({ to, replyTo: input.email, ...email })
      await payload.update({
        collection: 'contact-submissions',
        id: submissionId,
        data: { emailTerkirim: true },
        overrideAccess: true,
      })
    }
  } catch (error) {
    payload.logger.error({ err: error, msg: 'Gagal mengirim email notifikasi kontak' })
  }

  return { status: 'success' }
}
