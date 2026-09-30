import { expect, test } from '@playwright/test'

test.describe('Rute & locale', () => {
  test('/ dialihkan ke /id bila bahasa browser tidak didukung', async ({ browser }) => {
    const context = await browser.newContext({ locale: 'de-DE', extraHTTPHeaders: { 'Accept-Language': 'de-DE,de;q=0.9' } })
    const page = await context.newPage()
    await page.goto('/')
    await expect(page).toHaveURL(/\/id$/)
    await context.close()
  })

  test('/ dialihkan ke /en bila browser meminta English', async ({ browser }) => {
    const context = await browser.newContext({ locale: 'en-US', extraHTTPHeaders: { 'Accept-Language': 'en-US,en;q=0.9' } })
    const page = await context.newPage()
    await page.goto('/')
    await expect(page).toHaveURL(/\/en$/)
    await context.close()
  })

  for (const [locale, htmlLang] of [
    ['id', 'id'],
    ['en', 'en'],
    ['zh', 'zh-Hans'],
  ] as const) {
    test(`/${locale} merender dengan <html lang="${htmlLang}">`, async ({ page }) => {
      const response = await page.goto(`/${locale}`)
      expect(response?.status()).toBe(200)
      await expect(page.locator('html')).toHaveAttribute('lang', htmlLang)
      await expect(page.locator('#top')).toBeVisible()
    })
  }

  test('locale tak dikenal → 404', async ({ page }) => {
    const response = await page.goto('/fr')
    expect(response?.status()).toBe(404)
  })
})

test('halaman admin dapat dibuka', async ({ page }) => {
  await page.goto('/admin')
  await expect(page.locator('input[name="email"]')).toBeVisible()
})
