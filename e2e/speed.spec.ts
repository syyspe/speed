import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import {
  attachScreenshot,
  fakeGps,
  fakeVisibility,
  fakeWakeLock,
  sendReading,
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

const still = { speed: null, metresNorth: 0, accuracy: 5 }

test('shows 0 when standing still', async ({ page }, testInfo) => {
  await openWithPausedClock(page)
  await sendReading(page, still)
  await page.clock.runFor(1000)
  await sendReading(page, still)
  await expect(page.getByText('--', { exact: true })).toBeVisible()
  await page.clock.runFor(1000)
  await sendReading(page, still)
  await attachScreenshot(page, testInfo)
  await expect(page.getByText('0', { exact: true })).toBeVisible()
})

test('shows 0 after stopping', async ({ page }, testInfo) => {
  await openWithPausedClock(page)
  await sendReading(page, { ...still, speed: 12.5 })
  await page.clock.runFor(1000)
  await sendReading(page, still)
  await expect(page.getByText('45', { exact: true })).toBeVisible()
  await page.clock.runFor(1000)
  await sendReading(page, still)
  await attachScreenshot(page, testInfo)
  await expect(page.getByText('0', { exact: true })).toBeVisible()
})

test('drops the 0 after 3 seconds without a reading', async ({ page }, testInfo) => {
  await openWithPausedClock(page)
  await sendReading(page, still)
  await page.clock.runFor(2000)
  await sendReading(page, still)
  await page.clock.runFor(2900)
  await expect(page.getByText('0', { exact: true })).toBeVisible()
  await page.clock.runFor(100)
  await attachScreenshot(page, testInfo)
  await expect(page.getByText('--', { exact: true })).toBeVisible()
})

test('shows -- when moving without a speed', async ({ page }, testInfo) => {
  await openWithPausedClock(page)
  for (const metresNorth of [0, 10, 20, 30]) {
    await sendReading(page, { ...still, metresNorth })
    await page.clock.runFor(1000)
  }
  await attachScreenshot(page, testInfo)
  await expect(page.getByText('--', { exact: true })).toBeVisible()
})

test('shows -- when the signal is weak', async ({ page }, testInfo) => {
  await openWithPausedClock(page)
  for (let second = 0; second < 4; second += 1) {
    await sendReading(page, { ...still, accuracy: 100 })
    await page.clock.runFor(1000)
  }
  await attachScreenshot(page, testInfo)
  await expect(page.getByText('--', { exact: true })).toBeVisible()
})
