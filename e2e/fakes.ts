import type { Page, TestInfo } from '@playwright/test'

declare global {
  interface Window {
    sendSpeed: (metresPerSecond: number | null) => void
  }
}

/** Replaces the browser's GPS. Call before `page.goto`. */
export async function fakeGps(page: Page) {
  await page.addInitScript(() => {
    const watchers = new Map<number, PositionCallback>()
    let latest: GeolocationPosition | undefined
    let lastId = 0

    navigator.geolocation.watchPosition = (onPosition) => {
      lastId += 1
      watchers.set(lastId, onPosition)
      if (latest) onPosition(latest)
      return lastId
    }
    navigator.geolocation.clearWatch = (id) => {
      watchers.delete(id)
    }
    window.sendSpeed = (speed) => {
      latest = { coords: { speed } } as GeolocationPosition
      for (const onPosition of watchers.values()) onPosition(latest)
    }
  })
}

export async function sendSpeed(page: Page, metresPerSecond: number | null) {
  await page.evaluate((speed) => window.sendSpeed(speed), metresPerSecond)
}

export async function attachScreenshot(page: Page, testInfo: TestInfo) {
  const body = await page.screenshot()
  await testInfo.attach('screen', { body, contentType: 'image/png' })
  return body
}
