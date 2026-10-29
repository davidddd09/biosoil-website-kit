import { expect, test } from '@playwright/test'

import { adminCredentials, loginAsAdmin } from '../helpers/login'

test.describe('Panel admin', () => {
  test('admin bisa login dan melihat semua menu konten', async ({ page }) => {
    await loginAsAdmin(page)
    const nav = page.locator('nav').first()
    for (const label of ['Beranda', 'Pengaturan Situs', 'Galeri', 'Dokumen Legalitas', 'Pesan Masuk', 'Media', 'Pengguna']) {
      await expect(nav.getByText(label, { exact: true }).first()).toBeVisible()
    }
  })

  test('konten Beranda tersedia dalam 3 bahasa', async ({ page }) => {
    await loginAsAdmin(page)
    const expected = {
      id: 'Pengolahan Limbah B3 · Dumai, Riau',
      en: 'Hazardous Waste Processing · Dumai, Riau',
      zh: '危险废物处理 · 印尼廖内省杜迈',
    }
    for (const [locale, eyebrow] of Object.entries(expected)) {
      // Tidak menunggu iframe live preview (bisa terbuka dari tes lain) — cukup formulir editornya.
      await page.goto(`/admin/globals/homepage?locale=${locale}`, { waitUntil: 'domcontentloaded' })
      await expect(page.locator('input[name="hero.eyebrow"]')).toHaveValue(eyebrow)
    }
  })
})

test('editor tidak bisa menghapus dokumen legal, mengelola pengguna, atau menaikkan perannya', async ({
  playwright,
  baseURL,
}) => {
  const anon = await playwright.request.newContext({ baseURL })
  const tokenFor = async (email: string, password: string) => {
    const res = await anon.post('/api/users/login', { data: { email, password } })
    expect(res.ok()).toBeTruthy()
    return ((await res.json()) as { token: string }).token
  }
  const as = (token: string) =>
    playwright.request.newContext({ baseURL, extraHTTPHeaders: { Authorization: `JWT ${token}` } })

  const { email, password } = adminCredentials()
  const admin = await as(await tokenFor(email, password))
  const editorEmail = `editor-uji-${Date.now()}@example.test`
  const editorPassword = `uji-${crypto.randomUUID()}`

  // Aturan password: < 12 karakter ditolak.
  const weak = await admin.post('/api/users', { data: { email: editorEmail, password: 'pendek', role: 'editor' } })
  expect(weak.status()).toBe(400)

  const created = await admin.post('/api/users', { data: { email: editorEmail, password: editorPassword, role: 'editor' } })
  expect(created.ok()).toBeTruthy()
  const editorId = ((await created.json()) as { doc: { id: number } }).doc.id

  try {
    const editor = await as(await tokenFor(editorEmail, editorPassword))
    const legal = (await (await editor.get('/api/legal-documents?limit=1')).json()) as { docs: { id: number }[] }
    expect((await editor.delete(`/api/legal-documents/${legal.docs[0]!.id}`)).status()).toBe(403)
    expect((await editor.post('/api/users', { data: { email: 'x@example.test', password: editorPassword } })).status()).toBe(403)

    await editor.patch(`/api/users/${editorId}`, { data: { role: 'admin' } })
    const self = (await (await admin.get(`/api/users/${editorId}`)).json()) as { role: string }
    expect(self.role).toBe('editor')
    await editor.dispose()
  } finally {
    await admin.delete(`/api/users/${editorId}`)
    await admin.dispose()
    await anon.dispose()
  }
})

test.describe('Akses data privat (tanpa login)', () => {
  test('endpoint pembersih cache menolak tanpa token yang benar', async ({ request }) => {
    expect((await request.post('/next/revalidate')).status()).toBe(401)
    const wrong = await request.post('/next/revalidate', { headers: { 'x-revalidate-token': 'salah' } })
    expect(wrong.status()).toBe(401)
  })

  test('pesan masuk tidak bisa dibaca publik', async ({ request }) => {
    const res = await request.get('/api/contact-submissions')
    expect(res.status()).toBe(403)
  })

  test('lampiran PDF legal tidak bisa dibaca publik', async ({ request }) => {
    const res = await request.get('/api/legal-files')
    expect(res.status()).toBe(403)
  })

  test('draf Beranda tidak bisa dibaca publik', async ({ request }) => {
    const res = await request.get('/api/globals/homepage?draft=true')
    expect(res.ok()).toBeTruthy()
    const body = (await res.json()) as { _status?: string }
    expect(body._status).not.toBe('draft')
  })

  test('dokumen legal yang disembunyikan tidak ikut di API publik', async ({ playwright, baseURL }) => {
    const anonForLogin = await playwright.request.newContext({ baseURL })
    const login = await anonForLogin.post('/api/users/login', { data: adminCredentials() })
    expect(login.ok()).toBeTruthy()
    const { token } = (await login.json()) as { token: string }
    await anonForLogin.dispose()
    const admin = await playwright.request.newContext({ baseURL, extraHTTPHeaders: { Authorization: `JWT ${token}` } })

    const created = await admin.post('/api/legal-documents', {
      data: { dokumen: 'Dokumen uji tersembunyi', pemegang: 'Uji', nomor: 'UJI-HIDDEN-001', tampil: false },
    })
    expect(created.ok()).toBeTruthy()
    const { doc } = (await created.json()) as { doc: { id: number } }

    try {
      const anon = await playwright.request.newContext({ baseURL })
      const res = await anon.get('/api/legal-documents?limit=100')
      const body = (await res.json()) as { docs: { nomor: string; tampil: boolean }[] }
      expect(body.docs.length).toBeGreaterThan(0)
      expect(body.docs.map((d) => d.nomor)).not.toContain('UJI-HIDDEN-001')
      await anon.dispose()
    } finally {
      await admin.delete(`/api/legal-documents/${doc.id}`)
      await admin.dispose()
    }
  })
})
