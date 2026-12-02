import { expect, test } from '@playwright/test'

test('serves the standalone app manifest and mobile install icons', async ({ page, request }) => {
  await page.goto('/')

  const manifestLink = page.locator('link[rel="manifest"]')
  const appleIconLink = page.locator('link[rel="apple-touch-icon"]')
  await expect(manifestLink).toHaveAttribute('href', '/manifest.webmanifest')
  await expect(appleIconLink).toHaveAttribute('href', '/pwa/apple-touch-icon.png')

  const manifestResponse = await request.get('/manifest.webmanifest')
  await expect(manifestResponse).toBeOK()
  const manifest = await manifestResponse.json()
  expect(manifest).toMatchObject({
    name: 'TCChoice',
    id: '/',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    icons: [
      { sizes: '192x192', type: 'image/png' },
      { sizes: '512x512', type: 'image/png' },
      { sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  })

  const icons = [
    ...manifest.icons.map(({ src, sizes }: { src: string; sizes: string }) => ({
      url: new URL(src, manifestResponse.url()).href,
      size: Number(sizes.split('x')[0]),
    })),
    { url: new URL('/pwa/apple-touch-icon.png', page.url()).href, size: 180 },
  ]

  for (const { url, size } of icons) {
    const dimensions = await page.evaluate(async (src: string) => {
      const image = new Image()
      image.src = src
      await image.decode()
      return [image.naturalWidth, image.naturalHeight]
    }, url)
    expect(dimensions).toEqual([size, size])
  }
})
