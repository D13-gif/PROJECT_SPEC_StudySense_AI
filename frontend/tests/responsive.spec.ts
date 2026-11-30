import { expect, test } from '@playwright/test'

const routes = [
  '/overview',
  '/prediction',
  '/evaluation',
  '/dataset',
  '/history',
  '/about',
]

async function expectNoPageOverflow(page: import('@playwright/test').Page) {
  const widths = await page.evaluate(() => ({
    viewport: window.innerWidth,
    document: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
  }))
  expect(widths.document).toBeLessThanOrEqual(widths.viewport)
  expect(widths.body).toBeLessThanOrEqual(widths.viewport)
}

test.describe('Responsive routing', () => {
  for (const viewport of [
    { name: 'desktop', width: 1440, height: 900 },
    { name: 'laptop', width: 1024, height: 768 },
    { name: 'tablet', width: 768, height: 1024 },
    { name: 'mobile', width: 390, height: 844 },
  ]) {
    test(`${viewport.name} pages have no main horizontal overflow`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height })

      for (const route of routes) {
        await page.goto(route)
        await expect(page.locator('main')).toBeVisible()
        await expectNoPageOverflow(page)
      }
    })
  }

  test('mobile drawer opens and navigates', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/overview')

    await page.getByRole('button', { name: 'Buka navigasi' }).click()
    await expect(page.getByRole('navigation', { name: 'Navigasi utama' })).toBeVisible()
    await page.getByRole('navigation', { name: 'Navigasi utama' })
      .getByRole('link', { name: 'Prediksi', exact: true })
      .click()
    await expect(page).toHaveURL(/\/prediction$/)
  })

  test('prediction submits against the live API', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto('/prediction')
    const responsePromise = page.waitForResponse(
      (response) => response.url().endsWith('/api/predict'),
    )
    await page.getByRole('button', { name: 'Hitung estimasi' }).click()
    const response = await responsePromise
    expect(response.status()).toBe(200)
    await expect(page.getByText('Hasil Prediksi')).toBeVisible({ timeout: 30_000 })
  })

  test('captures overview screenshots at desktop and mobile widths', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/overview')
    await expect(page.getByRole('heading', { name: 'Selamat datang' })).toBeVisible()
    await page.screenshot({ path: 'test-results/overview-desktop.png', fullPage: true })

    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/overview')
    await expect(page.getByRole('heading', { name: 'Selamat datang' })).toBeVisible()
    await page.screenshot({ path: 'test-results/overview-mobile.png', fullPage: true })
  })
})
