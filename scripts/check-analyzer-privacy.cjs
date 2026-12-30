// With a local production server running, use the browser setup in check-analyzer-images.cjs.
// node scripts/check-analyzer-privacy.cjs http://localhost:3000
const assert = require('node:assert/strict')
const { chromium, devices } = require('playwright-core')
const JSZip = require('jszip')

const origin = new URL(process.argv[2] || 'http://localhost:3000').origin
const remotePhoto = 'https://export-photo.invalid/analyzer-fixture'
const relativePhoto = '/export-photo/analyzer-fixture'
const inlinePhoto = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'

async function check(browser, { name, profilePhoto, expectImage }) {
  const context = await browser.newContext({ ...devices['Pixel 5'], serviceWorkers: 'block' })
  try {
    const unexpected = []
    await context.route('**/*', route => {
      const request = route.request()
      const { origin: requestOrigin, pathname } = new URL(request.url())
      if (requestOrigin === origin && request.method() === 'GET' &&
          !pathname.startsWith('/api/') && !pathname.startsWith('/export-photo/')) {
        return route.continue()
      }
      unexpected.push(`${request.method()} ${request.url()}`)
      return route.abort()
    })
    await context.addInitScript(() => localStorage.setItem('ttw-cookie-consent', 'denied'))
    const page = await context.newPage()
    const json = JSON.stringify({
      Profile: { 'Profile Info': { ProfileMap: { displayName: 'Synthetic TTWrapper Fixture', profilePhoto } } },
      'Your Activity': { 'Watch History': { VideoList: [{ Date: '2026-01-03 15:05:00' }] } },
    })
    const zip = name.endsWith('.zip')
    const buffer = zip
      ? await new JSZip().file('export/user_data.json', json).generateAsync({ type: 'nodebuffer' })
      : Buffer.from(json)

    const response = await page.goto(`${origin}/analyze-wrapped#upload-section`)
    assert.equal(response.status(), 200)
    await page.locator('#file-input').setInputFiles({ name, mimeType: zip ? 'application/zip' : 'application/json', buffer })
    await page.locator('.upload-button').click()
    const result = page.locator('#wrap-results')
    await result.waitFor()
    assert.equal(await result.locator('.profile-name').innerText(), 'Synthetic TTWrapper Fixture')

    const photo = result.locator('img.profile-photo')
    assert.equal(await photo.count(), expectImage ? 1 : 0)
    if (expectImage) await photo.evaluate(image => image.decode())
    assert.deepEqual(unexpected, [])
    await page.reload()
    assert.equal(await result.count(), 0)
    assert.equal(await page.locator('#file-input').inputValue(), '')
  } finally {
    await context.close()
  }
}

async function main() {
  assert.equal(new URL(origin).hostname, 'localhost', 'Start a local production server on localhost')
  const browser = await chromium.launch()
  try {
    await check(browser, { name: 'synthetic.json', profilePhoto: remotePhoto, expectImage: false })
    await check(browser, { name: 'synthetic.zip', profilePhoto: relativePhoto, expectImage: false })
    await check(browser, { name: 'synthetic.json', profilePhoto: inlinePhoto, expectImage: true })
    console.log('Analyzer kept export-derived photo URLs off the network and displayed the embedded image.')
  } finally {
    await browser.close()
  }
}

main().catch(error => {
  console.error(error)
  process.exitCode = 1
})
