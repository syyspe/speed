import { expect, test } from '@playwright/test'
import type { Page, TestInfo } from '@playwright/test'
import { attachScreenshot, fakeGps, fakeWakeLock, inkBox, sendSpeed } from './fakes.ts'

const portrait = { width: 390, height: 844 }
const landscape = { width: 844, height: 390 }

test.beforeEach(async ({ page }) => {
  await fakeGps(page)
  await fakeWakeLock(page)
})

async function showSpeed(page: Page, testInfo: TestInfo, metresPerSecond: number) {
  await page.goto('/')
  await sendSpeed(page, metresPerSecond)
  const box = await inkBox(page, await attachScreenshot(page, testInfo))
  return { ...box, width: box.right - box.left, height: box.bottom - box.top }
}

test('fills the screen in portrait', async ({ page }, testInfo) => {
  await page.setViewportSize(portrait)
  const ink = await showSpeed(page, testInfo, 12.5)
  expect(ink.width).toBeGreaterThan(portrait.width * 0.85)
  expect(ink.left).toBeGreaterThan(0)
  expect(ink.right).toBeLessThan(portrait.width - 1)
})

test('fills the screen in landscape', async ({ page }, testInfo) => {
  await page.setViewportSize(landscape)
  const ink = await showSpeed(page, testInfo, 12.5)
  expect(ink.height).toBeGreaterThan(landscape.height * 0.85)
  expect(ink.top).toBeGreaterThan(0)
  expect(ink.bottom).toBeLessThan(landscape.height - 1)
})

test('fits three digits', async ({ page }, testInfo) => {
  await page.setViewportSize(portrait)
  const ink = await showSpeed(page, testInfo, 30)
  await expect(page.getByText('108', { exact: true })).toBeVisible()
  expect(ink.width).toBeGreaterThan(portrait.width * 0.85)
  expect(ink.left).toBeGreaterThan(0)
  expect(ink.right).toBeLessThan(portrait.width - 1)
})
