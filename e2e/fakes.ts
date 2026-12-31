import type { Page, TestInfo } from '@playwright/test'

declare global {
  interface Window {
    sendSpeed: (metresPerSecond: number | null) => void
    setVisibility: (state: DocumentVisibilityState) => void
    heldLocks: Set<EventTarget>
    isWakeLockRefused: boolean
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

/** Lets a test hide and show the app. Call before `page.goto`. */
export async function fakeVisibility(page: Page) {
  await page.addInitScript(() => {
    let visibility: DocumentVisibilityState = 'visible'
    Object.defineProperty(document, 'visibilityState', { get: () => visibility })
    window.setVisibility = (state) => {
      visibility = state
      document.dispatchEvent(new Event('visibilitychange'))
    }
  })
}

export async function setVisibility(page: Page, state: DocumentVisibilityState) {
  await page.evaluate((state) => window.setVisibility(state), state)
}

/** Replaces the Screen Wake Lock API. Call before `page.goto`. */
export async function fakeWakeLock(page: Page) {
  await page.addInitScript(() => {
    window.heldLocks = new Set()
    window.isWakeLockRefused = false
    const request = async () => {
      if (window.isWakeLockRefused) throw new DOMException('Refused', 'NotAllowedError')
      const lock = new EventTarget()
      window.heldLocks.add(lock)
      return lock
    }
    Object.defineProperty(navigator, 'wakeLock', { value: { request } })
  })
}

/** Refuses every lock until `allowWakeLock`. Call after `fakeWakeLock`, before `page.goto`. */
export async function refuseWakeLock(page: Page) {
  await page.addInitScript(() => {
    window.isWakeLockRefused = true
  })
}

export async function allowWakeLock(page: Page) {
  await page.evaluate(() => {
    window.isWakeLockRefused = false
  })
}

/** Releases the locks the way the browser does by itself. */
export async function releaseWakeLocks(page: Page) {
  await page.evaluate(() => {
    const released = [...window.heldLocks]
    window.heldLocks.clear()
    for (const lock of released) lock.dispatchEvent(new Event('release'))
  })
}

export async function isScreenKeptOn(page: Page) {
  return page.evaluate(() => window.heldLocks.size > 0)
}

export async function attachScreenshot(page: Page, testInfo: TestInfo) {
  const body = await page.screenshot()
  await testInfo.attach('screen', { body, contentType: 'image/png' })
  return body
}

/** The edges of the dark pixels in a screenshot. */
export async function inkBox(page: Page, screenshot: Buffer) {
  return page.evaluate(async (base64) => {
    const image = new Image()
    image.src = `data:image/png;base64,${base64}`
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.width
    canvas.height = image.height
    const context = canvas.getContext('2d')!
    context.drawImage(image, 0, 0)
    const { data } = context.getImageData(0, 0, image.width, image.height)

    const xs: number[] = []
    const ys: number[] = []
    for (let i = 0; i < data.length; i += 4) {
      if (data[i] > 128) continue
      const pixel = i / 4
      xs.push(pixel % image.width)
      ys.push(Math.floor(pixel / image.width))
    }
    const min = (values: number[]) => values.reduce((a, b) => Math.min(a, b))
    const max = (values: number[]) => values.reduce((a, b) => Math.max(a, b))
    return { left: min(xs), right: max(xs), top: min(ys), bottom: max(ys) }
  }, screenshot.toString('base64'))
}
