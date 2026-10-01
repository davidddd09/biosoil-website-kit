import { expect, test } from '@playwright/test'

test.describe('SEO & header keamanan', () => {
  for (const [locale, title, lang] of [
    ['id', 'BIOSOIL — Pengolahan Spent Bleaching Earth', 'id'],
    ['en', 'BIOSOIL — Spent Bleaching Earth Processing', 'en'],
    ['zh', 'BIOSOIL — 废白土处理', 'zh-Hans'],
  ] as const) {
    test(`/${locale}: title, description, canonical, hreflang, OG, JSON-LD`, async ({ page }) => {
      await page.goto(`/${locale}`)
      await expect(page).toHaveTitle(new RegExp(`^${title}`))
      await expect(page.locator('html')).toHaveAttribute('lang', lang)
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{60,}/)
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`/${locale}$`))
      for (const hreflang of ['id', 'en', 'zh-Hans', 'x-default']) {
        await expect(page.locator(`link[rel="alternate"][hreflang="${hreflang}"]`)).toHaveCount(1)
      }
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/api\/media\/file\/.+1200x630/)
      const jsonLd = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? '{}')
      expect(jsonLd).toMatchObject({ '@type': 'Organization', name: 'PT Biomass Soil Industry', alternateName: 'BIOSOIL' })
      expect(jsonLd.address).toHaveLength(2)
    })
  }

  test('robots.txt & sitemap.xml', async ({ request }) => {
    const robots = await (await request.get('/robots.txt')).text()
    expect(robots).toContain('Disallow: /admin')
    expect(robots).toMatch(/Sitemap: .+\/sitemap\.xml/)
    const sitemap = await (await request.get('/sitemap.xml')).text()
    for (const l of ['id', 'en', 'zh']) expect(sitemap).toContain(`/${l}</loc>`)
    expect(sitemap).toContain('hreflang="zh-Hans"')
  })

  test('halaman publik mengirim CSP dengan nonce dan header keamanan', async ({ request }) => {
    const res = await request.get('/id')
    const headers = res.headers()
    expect(headers['content-security-policy']).toMatch(/script-src 'self' 'nonce-[^']+' 'strict-dynamic'/)
    expect(headers['content-security-policy']).toContain("frame-ancestors 'self'")
    expect(headers['x-frame-options']).toBe('SAMEORIGIN')
    expect(headers['x-content-type-options']).toBe('nosniff')
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin')
    // Nonce berbeda di setiap request
    const again = (await request.get('/id')).headers()['content-security-policy']
    expect(again).not.toBe(headers['content-security-policy'])
  })

  test('CSP tidak memblokir apa pun (tanpa pelanggaran di console)', async ({ page }) => {
    const violations: string[] = []
    page.on('console', (m) => {
      if (/Content Security Policy|Refused to/i.test(m.text())) violations.push(m.text())
    })
    await page.goto('/id')
    await page.getByRole('button', { name: 'EN', exact: true }).click()
    await expect(page).toHaveURL(/\/en$/)
    expect(violations).toEqual([])
  })

  test('tidak ada webfont CJK yang dimuat (zh memakai font sistem)', async ({ page }) => {
    for (const locale of ['id', 'en', 'zh']) {
      await page.goto(`/${locale}`, { waitUntil: 'networkidle' })
      const families = await page.evaluate(() => [...document.fonts].map((f) => f.family))
      expect(families.some((f) => /Noto|SC$/.test(f))).toBe(false)
    }
  })

  test('URL tak dikenal → 404 bermerek', async ({ page }) => {
    const res = await page.goto('/halaman-tidak-ada')
    expect(res?.status()).toBe(404)
    await expect(page.locator('h1')).toHaveText('Halaman tidak ditemukan.')
    await expect(page.getByRole('link', { name: 'Beranda' })).toHaveAttribute('href', '/id')
  })
})
