import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import {
  attachScreenshot,
  fakeGps,
  fakeVisibility,
  fakeWakeLock,
  sendSpeed,
  setVisibility,
} from './fakes.ts'

test.beforeEach(async ({ page }) => {
  await fakeGps(page)
  await fakeWakeLock(page)
})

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

/** Opens the app with time standing still, so only the test moves it. */
async function openWithPausedClock(page: Page) {
  const start = new Date('2027-01-01T12:00:00')
  await page.clock.install({ time: start })
  await page.goto('/')
  await page.clock.pauseAt(new Date(start.getTime() + 60_000))
}

test('shows -- after 3 seconds without a reading', async ({ page }, testInfo) => {
  await openWithPausedClock(page)
  await sendSpeed(page, 12.5)
  await page.clock.runFor(2900)
  await expect(page.getByText('45', { exact: true })).toBeVisible()
  await page.clock.runFor(100)
  await attachScreenshot(page, testInfo)
  await expect(page.getByText('--', { exact: true })).toBeVisible()
})

test('a reading without a speed does not keep the old one', async ({ page }, testInfo) => {
  await openWithPausedClock(page)
  await sendSpeed(page, 12.5)
  await page.clock.runFor(2000)
  await sendSpeed(page, null)
  await attachScreenshot(page, testInfo)
  await expect(page.getByText('45', { exact: true })).toBeVisible()
  await page.clock.runFor(1000)
  await expect(page.getByText('--', { exact: true })).toBeVisible()
})

test('shows -- on return until a new reading', async ({ page }, testInfo) => {
  await fakeVisibility(page)
  await page.goto('/')
  await sendSpeed(page, 12.5)
  await expect(page.getByText('45', { exact: true })).toBeVisible()
  await setVisibility(page, 'hidden')
  await setVisibility(page, 'visible')
  await attachScreenshot(page, testInfo)
  await expect(page.getByText('--', { exact: true })).toBeVisible()
  await sendSpeed(page, 10)
  await expect(page.getByText('36', { exact: true })).toBeVisible()
})
