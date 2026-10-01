import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const viewports = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
]

for (const vp of viewports) {
  for (const locale of ['id', 'en', 'zh']) {
    test(`aksesibilitas WCAG 2.2 AA: /${locale} (${vp.name})`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height })
      await page.goto(`/${locale}`)
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        // Next.js dev overlay/badge hanya ada di development
        .exclude('nextjs-portal')
        .analyze()
      const summary = results.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        nodes: v.nodes.slice(0, 3).map((n) => n.target.join(' ')),
      }))
      expect(summary).toEqual([])
    })
  }
}

test('404 global aksesibel', async ({ page }) => {
  await page.goto('/halaman-tidak-ada')
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).exclude('nextjs-portal').analyze()
  expect(results.violations.map((v) => v.id)).toEqual([])
})
