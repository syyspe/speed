import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { attachScreenshot } from './fakes.ts'

/** The image's width and height, such as "192x192"; fails if it doesn't load. */
async function imageSize(page: Page, url: string) {
  return page.evaluate(async (url) => {
    const image = new Image()
    image.src = url
    await image.decode()
    return `${image.naturalWidth}x${image.naturalHeight}`
  }, url)
}

test('can be added to the Home Screen', async ({ page }, testInfo) => {
  await page.goto('/speed/icon-512.png')
  await attachScreenshot(page, testInfo)
  await page.goto('/speed/')

  const manifestLink = page.locator('link[rel="manifest"]')
  await expect(manifestLink).toHaveAttribute('href', '/speed/manifest.webmanifest')
  const manifest = await (await page.request.get('/speed/manifest.webmanifest')).json()
  expect(manifest).toMatchObject({ name: 'Speed', display: 'standalone', start_url: './' })

  expect(manifest.icons).toHaveLength(2)
  for (const icon of manifest.icons) {
    // Relative, so that it also works under /speed/ on GitHub Pages.
    expect(icon.src).not.toMatch(/^\//)
    expect(await imageSize(page, icon.src)).toBe(icon.sizes)
  }

  const touchIcon = page.locator('link[rel="apple-touch-icon"]')
  await expect(touchIcon).toHaveAttribute('href', '/speed/icon-180.png')
  expect(await imageSize(page, '/speed/icon-180.png')).toBe('180x180')
})
