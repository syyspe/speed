import { expect, test } from '@playwright/test'
import { attachScreenshot } from './fakes.ts'

// No fake GPS here: Chromium itself denies location unless a test grants it.
test('says how to allow location', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await attachScreenshot(page, testInfo)
  await expect(page.locator('main')).toHaveText(
    'Speed needs your location. Allow it in Settings > Privacy & Security > ' +
      'Location Services > Safari Websites, then reopen the app.',
  )
})
