import { expect, test } from '@playwright/test'
import { attachScreenshot, fakeGps, sendSpeed } from './fakes.ts'

test.beforeEach(({ page }) => fakeGps(page))

test('shows the GPS speed in km/h', async ({ page }, testInfo) => {
  await page.goto('/')
  await sendSpeed(page, 12.5)
  await attachScreenshot(page, testInfo)
  await expect(page.getByText('45', { exact: true })).toBeVisible()
})

for (const noSpeed of [null, -1]) {
  test(`shows -- without a speed (${noSpeed})`, async ({ page }, testInfo) => {
    await page.goto('/')
    await sendSpeed(page, noSpeed)
    await attachScreenshot(page, testInfo)
    await expect(page.getByText('--', { exact: true })).toBeVisible()
  })
}

test('is black on white in dark mode', async ({ page }, testInfo) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/')
  await sendSpeed(page, 12.5)
  await attachScreenshot(page, testInfo)
  await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(255, 255, 255)')
  await expect(page.locator('html')).toHaveCSS('color', 'rgb(0, 0, 0)')
})
