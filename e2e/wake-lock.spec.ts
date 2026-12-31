import { expect, test } from '@playwright/test'
import {
  attachScreenshot,
  fakeGps,
  fakeVisibility,
  fakeWakeLock,
  isScreenKeptOn,
  releaseWakeLocks,
  sendSpeed,
  setVisibility,
} from './fakes.ts'

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await fakeGps(page)
  await fakeVisibility(page)
})

test('keeps the screen on', async ({ page }) => {
  await fakeWakeLock(page)
  await page.goto('/')
  await expect.poll(() => isScreenKeptOn(page)).toBe(true)
})

test('takes the lock again on return', async ({ page }, testInfo) => {
  await fakeWakeLock(page)
  await page.goto('/')
  await expect.poll(() => isScreenKeptOn(page)).toBe(true)
  await setVisibility(page, 'hidden')
  await releaseWakeLocks(page)
  expect(await isScreenKeptOn(page)).toBe(false)
  await setVisibility(page, 'visible')
  await sendSpeed(page, 12.5)
  await attachScreenshot(page, testInfo)
  await expect.poll(() => isScreenKeptOn(page)).toBe(true)
})

test('takes the lock again when it is released in use', async ({ page }) => {
  await fakeWakeLock(page)
  await page.goto('/')
  await expect.poll(() => isScreenKeptOn(page)).toBe(true)
  await releaseWakeLocks(page)
  await expect.poll(() => isScreenKeptOn(page)).toBe(true)
})
