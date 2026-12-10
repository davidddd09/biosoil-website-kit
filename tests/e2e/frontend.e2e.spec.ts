import { expect, test } from '@playwright/test'

import { adminCredentials } from '../helpers/login'

const ANCHORS = ['top', 'tentang', 'proses', 'produk', 'pengangkutan', 'kepatuhan', 'legalitas', 'galeri', 'kontak']

const CONTENT = {
  id: { h1: 'Mengolah Spent Bleaching Earth menjadi', iscc: '2 Juni 2027', nav: 'Proses' },
  en: { h1: 'Turning spent bleaching earth into', iscc: '2 June 2027', nav: 'Process' },
  zh: { h1: '让废白土', iscc: '2027年6月2日', nav: '工艺流程' },
} as const

test.describe('Halaman publik 3 bahasa', () => {
  for (const [locale, c] of Object.entries(CONTENT)) {
    test(`/${locale}: semua bagian, anchor & konten CMS tampil`, async ({ page }) => {
      await page.goto(`/${locale}`)
      await expect(page.locator('h1')).toContainText(c.h1)
      for (const id of ANCHORS) await expect(page.locator(`#${id}`)).toHaveCount(1)

      // Label bagian bernomor 01–07 berurutan
      const numbers = await page.locator('main section p > span:first-child').allTextContents()
      expect(numbers.filter((n) => /^0\d$/.test(n))).toEqual(['01', '02', '03', '04', '05', '06', '07'])

      // Tanggal ISCC diformat sesuai bahasa
      await expect(page.locator('#legalitas')).toContainText(c.iscc)
      // Menu header
      await expect(page.getByRole('navigation').first()).toContainText(c.nav)
      // Tombol bahasa aktif
      await expect(page.locator('button[aria-pressed="true"]').first()).toHaveAttribute('lang', /./)
    })
  }

  test('placeholder [..] tidak pernah tampil; elemen kosong disembunyikan', async ({ page }) => {
    for (const locale of Object.keys(CONTENT)) {
      await page.goto(`/${locale}`)
      const text = await page.locator('body').innerText()
      expect(text).not.toMatch(/\[[^\]]*(TELEPON|PHONE|EMAIL@|SPESIFIKASI|SPEC|MITRA|PARTNERS|待填写|Tambahkan|Add a short|请补充|Foto armada|Fleet photo)[^\]]*\]/i)
    }
    await page.goto('/id')
    // Spesifikasi FFA belum diisi → barisnya tidak ada; Sertifikasi (terisi) tetap ada
    await expect(page.locator('#produk')).not.toContainText('Asam lemak bebas')
    await expect(page.locator('#produk')).toContainText('ISCC EU / Non-ISCC')
    // Telepon & email belum diisi → baris kontak hanya jam operasional
    await expect(page.locator('#kontak dl dt')).toHaveText(['Jam operasional'])
  })

  test('tile galeri tanpa foto (armada) disembunyikan', async ({ page }) => {
    await page.goto('/id')
    await expect(page.locator('#galeri li')).toHaveCount(8)
    await expect(page.locator('#galeri')).not.toContainText('Armada khusus limbah B3')
  })

  test('ganti bahasa mempertahankan anchor di URL', async ({ page }) => {
    await page.goto('/id#kepatuhan')
    await page.getByRole('button', { name: 'EN', exact: true }).click()
    await expect(page).toHaveURL(/\/en#kepatuhan$/)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.getByRole('button', { name: 'EN', exact: true })).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('h1')).toContainText(CONTENT.en.h1)
    // Bagian tujuan benar-benar dibuka (tergulir ke layar)
    await expect(page.locator('#kepatuhan h2')).toBeInViewport()
  })

  test('ganti bahasa dari tengah halaman membawa bagian yang sedang dibaca', async ({ page }) => {
    await page.goto('/id')
    await page.locator('#galeri').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
    // Tekan tombol tanpa menggulir ke header (mis. dari menu yang terbuka di tengah halaman)
    await page.getByRole('button', { name: '中文', exact: true }).evaluate((el: HTMLElement) => el.click())
    await expect(page).toHaveURL(/\/zh#galeri$/)
  })

  test('tanpa anchor (di hero) ganti bahasa ke halaman teratas', async ({ page }) => {
    await page.goto('/en')
    await page.getByRole('button', { name: '中文', exact: true }).click()
    await expect(page).toHaveURL(/\/zh$/)
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-Hans')
    // Regresi: halaman sempat tergulir mulus sampai footer setelah ganti bahasa (smooth scroll
    // bertabrakan dengan scroll otomatis Next.js). Beri waktu animasi berjalan, lalu pastikan tetap di atas.
    await page.waitForTimeout(1_000)
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
  })
})

test.describe('Mobile (390 px)', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('menu mobile buka/tutup dan menutup setelah memilih tautan', async ({ page }) => {
    await page.goto('/id')
    const toggle = page.getByRole('button', { name: 'Buka menu' })
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await toggle.click()
    const close = page.getByRole('button', { name: 'Tutup menu' })
    await expect(close).toHaveAttribute('aria-expanded', 'true')
    await page.getByRole('link', { name: 'Galeri' }).first().click()
    await expect(page).toHaveURL(/#galeri$/)
    await expect(page.getByRole('button', { name: 'Buka menu' })).toHaveAttribute('aria-expanded', 'false')
  })

  test('tidak ada scroll horizontal', async ({ page }) => {
    for (const locale of Object.keys(CONTENT)) {
      await page.goto(`/${locale}`)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      expect(overflow).toBeLessThanOrEqual(0)
    }
  })
})

test('perubahan teks di admin langsung tampil di website', async ({ playwright, baseURL, page }) => {
  const api = await playwright.request.newContext({ baseURL })
  const login = await api.post('/api/users/login', { data: adminCredentials() })
  const { token } = (await login.json()) as { token: string }
  const headers = { Authorization: `JWT ${token}` }

  const current = (await (await api.get('/api/globals/homepage?locale=id&depth=0', { headers })).json()) as {
    hero: Record<string, unknown> & { trust: string }
  }
  const original = current.hero.trust
  const marker = `Uji perubahan ${Date.now()}`

  // Isi cache dulu, lalu ubah → halaman berikutnya harus sudah memuat teks baru.
  await page.goto('/id')
  await expect(page.locator('#top')).toContainText(original)

  try {
    const res = await api.post('/api/globals/homepage?locale=id', {
      headers,
      data: { hero: { ...current.hero, trust: marker }, _status: 'published' },
    })
    expect(res.ok()).toBeTruthy()
    await page.goto('/id')
    await expect(page.locator('#top')).toContainText(marker)
  } finally {
    await api.post('/api/globals/homepage?locale=id', {
      headers,
      data: { hero: { ...current.hero, trust: original }, _status: 'published' },
    })
    await api.dispose()
  }
  await page.goto('/id')
  await expect(page.locator('#top')).toContainText(original)
})
