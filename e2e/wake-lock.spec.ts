import { expect, test } from '@playwright/test'
import {
  allowWakeLock,
  attachScreenshot,
  fakeGps,
  fakeVisibility,
  fakeWakeLock,
  isScreenKeptOn,
  refuseWakeLock,
  releaseWakeLocks,
  sendSpeed,
  setVisibility,
} from './fakes.ts'

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await fakeGps(page)
  await fakeVisibility(page)
  await fakeWakeLock(page)
})

test('keeps the screen on', async ({ page }) => {
  await page.goto('/')
  await expect.poll(() => isScreenKeptOn(page)).toBe(true)
})

test('takes the lock again on return', async ({ page }, testInfo) => {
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
  await page.goto('/')
  await expect.poll(() => isScreenKeptOn(page)).toBe(true)
  await releaseWakeLocks(page)
  await expect.poll(() => isScreenKeptOn(page)).toBe(true)
})

test('asks for a tap when the lock is refused', async ({ page }, testInfo) => {
  await refuseWakeLock(page)
  await page.goto('/')
  await sendSpeed(page, 12.5)
  await attachScreenshot(page, testInfo)
  const tapLine = page.getByRole('button', { name: 'Tap to keep the screen on' })
  await expect(tapLine).toBeVisible()
  await expect(page.getByText('45', { exact: true })).toBeVisible()

  await allowWakeLock(page)
  // The top left corner, far from the line itself: the whole screen takes the tap.
  await page.mouse.click(5, 5)
  await expect(tapLine).toBeHidden()
  expect(await isScreenKeptOn(page)).toBe(true)
})
