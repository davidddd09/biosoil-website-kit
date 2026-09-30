import { expect, test, type APIRequestContext, type Page } from '@playwright/test'

import { adminCredentials } from '../helpers/login'

const MAILPIT = process.env.MAILPIT_URL || 'http://localhost:8025'

async function adminApi(playwright: { request: { newContext: (o: object) => Promise<APIRequestContext> } }, baseURL?: string) {
  const anon = await playwright.request.newContext({ baseURL })
  const login = await anon.post('/api/users/login', { data: adminCredentials() })
  const { token } = (await login.json()) as { token: string }
  await anon.dispose()
  return playwright.request.newContext({ baseURL, extraHTTPHeaders: { Authorization: `JWT ${token}` } })
}

async function findSubmissions(api: APIRequestContext, email: string) {
  const res = await api.get(`/api/contact-submissions?where[email][equals]=${encodeURIComponent(email)}&depth=0`)
  return ((await res.json()) as { docs: { id: number; nama: string; peran: string; locale: string; emailTerkirim: boolean }[] }).docs
}

const form = (page: Page) => page.locator('#kontak form')

test.describe('Formulir kontak', () => {
  test('validasi: field wajib & email salah, pesan sesuai bahasa', async ({ page }) => {
    await page.goto('/id#kontak')
    await form(page).getByRole('button', { name: 'Kirim pesan' }).click()
    await expect(form(page).getByLabel('Nama')).toHaveAttribute('aria-invalid', 'true')
    await expect(form(page).getByLabel('Nama')).toBeFocused()
    await expect(form(page)).toContainText('Wajib diisi.')
    await expect(form(page).getByLabel('Email')).toHaveAttribute('aria-invalid', 'true')

    await form(page).getByLabel('Nama').fill('Uji')
    await form(page).getByLabel('Email').fill('bukan-email')
    await form(page).getByLabel('Pesan').fill('Halo')
    await form(page).getByRole('button', { name: 'Kirim pesan' }).click()
    await expect(form(page)).toContainText('Alamat email tidak valid.')
    await expect(form(page).getByLabel('Nama')).not.toHaveAttribute('aria-invalid', 'true')

    await page.goto('/en#kontak')
    await form(page).getByRole('button', { name: 'Send message' }).click()
    await expect(form(page)).toContainText('This field is required.')

    await page.goto('/zh#kontak')
    await form(page).getByRole('button', { name: '发送' }).click()
    await expect(form(page)).toContainText('此项为必填项。')
  })

  test('kirim berhasil: tersimpan di Pesan Masuk & email notifikasi terkirim', async ({ page, playwright, baseURL, request }) => {
    const unique = `Uji Kontak ${Date.now()}`
    const email = `uji-${Date.now()}@example.test`

    await page.goto('/en#kontak')
    await form(page).getByLabel('Name').fill(unique)
    await form(page).getByLabel('Company').fill('PT Uji Refinery')
    await form(page).getByLabel('Email').fill(email)
    await form(page).getByLabel('I am a').selectOption('buyer')
    await form(page).getByLabel('Message').fill('Please send SBEO specifications.\nThank you.')
    await form(page).getByRole('button', { name: 'Send message' }).click()

    const status = form(page).getByRole('status')
    await expect(status).toContainText('Thank you')
    await expect(status).toBeFocused()
    await expect(form(page).getByLabel('Name')).toHaveValue('')

    const api = await adminApi(playwright, baseURL)
    try {
      const docs = await findSubmissions(api, email)
      expect(docs).toHaveLength(1)
      expect(docs[0]).toMatchObject({ nama: unique, peran: 'buyer', locale: 'en', emailTerkirim: true })

      // Email masuk ke Mailpit (SMTP lokal)
      await expect
        .poll(async () => {
          const res = await request.get(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`"${unique}"`)}`)
          const body = (await res.json()) as { messages?: { Subject: string; ReplyTo?: { Address: string }[] }[] }
          return body.messages?.[0]?.Subject ?? ''
        })
        .toContain(unique)
    } finally {
      for (const doc of await findSubmissions(api, email)) await api.delete(`/api/contact-submissions/${doc.id}`)
      await api.dispose()
    }
  })

  test('honeypot terisi: tampil berhasil tetapi tidak disimpan', async ({ page, playwright, baseURL }) => {
    const email = `bot-${Date.now()}@example.test`
    await page.goto('/id#kontak')
    await form(page).getByLabel('Nama').fill('Bot')
    await form(page).getByLabel('Email').fill(email)
    await form(page).getByLabel('Pesan').fill('spam')
    await form(page).locator('input[name="website"]').evaluate((el: HTMLInputElement) => (el.value = 'http://spam.example'))
    await form(page).getByRole('button', { name: 'Kirim pesan' }).click()
    await expect(form(page).getByRole('status')).toContainText('Terima kasih')

    const api = await adminApi(playwright, baseURL)
    expect(await findSubmissions(api, email)).toHaveLength(0)
    await api.dispose()
  })
})

test('tombol WhatsApp muncul bila nomor diisi di Pengaturan Situs', async ({ page, playwright, baseURL }) => {
  await page.goto('/id')
  await expect(page.locator('#kontak a[href^="https://wa.me/"]')).toHaveCount(0)

  const api = await adminApi(playwright, baseURL)
  try {
    const res = await api.post('/api/globals/site-settings', { data: { whatsapp: '+62 812-0000-1111' } })
    expect(res.ok()).toBeTruthy()
    await page.goto('/id')
    const wa = page.locator('#kontak a[href^="https://wa.me/"]')
    await expect(wa).toHaveAttribute('href', 'https://wa.me/6281200001111')
    await expect(wa).toContainText('Chat WhatsApp')
  } finally {
    await api.post('/api/globals/site-settings', { data: { whatsapp: '' } })
    await api.dispose()
  }
})
