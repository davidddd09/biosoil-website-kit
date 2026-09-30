import type { Page } from '@playwright/test'
import { expect } from '@playwright/test'

/** Kredensial admin dev dari .env (SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD), sama dengan yang dipakai `pnpm seed`. */
export function adminCredentials() {
  const email = process.env.SEED_ADMIN_EMAIL
  const password = process.env.SEED_ADMIN_PASSWORD
  if (!email || !password) throw new Error('Isi SEED_ADMIN_EMAIL dan SEED_ADMIN_PASSWORD di .env lalu jalankan `pnpm seed`.')
  return { email, password }
}

export async function loginAsAdmin(page: Page): Promise<void> {
  const { email, password } = adminCredentials()
  await page.goto('/admin/login')
  await page.locator('#field-email').fill(email)
  await page.locator('#field-password').fill(password)
  await page.locator('button[type="submit"]').click()
  await page.waitForURL(/\/admin\/?$/)
  await expect(page.locator('nav').first()).toBeVisible()
}
