import { expect, test } from '@playwright/test'

import { adminCredentials, loginAsAdmin } from '../helpers/login'

async function adminToken(request: import('@playwright/test').APIRequestContext) {
  const res = await request.post('/api/users/login', { data: adminCredentials() })
  return ((await res.json()) as { token: string }).token
}

test('rute pratinjau menolak pengunjung yang belum login', async ({ request }) => {
  const res = await request.get('/next/preview?locale=id', { maxRedirects: 0 })
  expect(res.status()).toBe(403)
})

test('live preview menampilkan draf; publik tetap melihat versi terbit', async ({ page, request, browser }) => {
  const token = await adminToken(request)
  const headers = { Authorization: `JWT ${token}` }
  const published = (await (await request.get('/api/globals/homepage?locale=id&depth=0', { headers })).json()) as {
    hero: Record<string, unknown> & { trust: string }
  }
  const draftText = `Draf pratinjau ${Date.now()}`

  try {
    await loginAsAdmin(page)
    await page.goto('/admin/globals/homepage?locale=id')
    // Status buka/tutup live preview disimpan per pengguna → buka hanya bila belum aktif.
    const toggler = page.locator('#live-preview-toggler')
    await expect(toggler).toBeVisible()
    if (!(await toggler.getAttribute('class'))?.includes('live-preview-toggler--active')) await toggler.click()
    await expect(toggler).toHaveClass(/live-preview-toggler--active/)
    const frame = page.frameLocator('iframe').first()
    await expect(frame.locator('h1')).toContainText('Mengolah Spent Bleaching Earth', { timeout: 20_000 })

    // Ubah teks → autosave draf → iframe memuat ulang dengan teks draf
    await page.locator('input[name="hero.trust"]').fill(draftText)
    await expect(frame.locator('#top')).toContainText(draftText, { timeout: 20_000 })

    // Pengunjung publik (tanpa cookie draft mode) tetap melihat versi terbit
    const visitor = await browser.newPage()
    await visitor.goto('/id')
    await expect(visitor.locator('#top')).toContainText(published.hero.trust)
    await expect(visitor.locator('#top')).not.toContainText(draftText)
    await visitor.close()
  } finally {
    await request.post('/api/globals/homepage?locale=id', {
      headers,
      data: { hero: published.hero, _status: 'published' },
    })
  }
})

test('dashboard memperingatkan dokumen legal yang berakhir ≤ 60 hari', async ({ page, request }) => {
  const token = await adminToken(request)
  const headers = { Authorization: `JWT ${token}` }

  // Bersihkan sisa dokumen uji dari run sebelumnya yang terhenti di tengah jalan.
  const leftovers = await request.get('/api/legal-documents?where[nomor][like]=UJI-EXP-&limit=100&depth=0', { headers })
  for (const old of ((await leftovers.json()) as { docs: { id: number }[] }).docs) {
    await request.delete(`/api/legal-documents/${old.id}`, { headers })
  }

  const name = `Izin uji kedaluwarsa ${Date.now()}`
  const soon = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString()
  const created = await request.post('/api/legal-documents', {
    headers,
    data: { dokumen: name, pemegang: 'Uji', nomor: `UJI-EXP-${Date.now()}`, berlakuSampai: soon, tampil: false },
  })
  const { doc } = (await created.json()) as { doc: { id: number } }
  const alert = page.getByRole('alert').filter({ hasText: 'dokumen legal perlu diperpanjang' })

  try {
    await loginAsAdmin(page)
    await page.goto('/admin')
    await expect(alert).toContainText(name)
    await expect(alert.locator('li').filter({ hasText: name })).toContainText(/(9|10) hari lagi/)
  } finally {
    await request.delete(`/api/legal-documents/${doc.id}`, { headers })
  }

  // Setelah dihapus, dokumen uji tidak lagi diperingatkan (dokumen asli yang hampir berakhir boleh tetap ada).
  await page.goto('/admin')
  await expect(page.getByText(name)).toHaveCount(0)
})
