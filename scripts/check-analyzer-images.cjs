// With a local production server running, install the optional browser runner:
// npm install --no-save --package-lock=false playwright-core@1.61.1
// npx playwright-core install chromium
// node scripts/check-analyzer-images.cjs http://localhost:3000
const assert = require('node:assert/strict')
const { chromium, devices } = require('playwright-core')

async function check(browser, anchor) {
  const page = await browser.newPage(devices['Pixel 5'])
  let release
  const gate = new Promise(resolve => { release = resolve })
  try {
    await page.route('**/images/*.jpg', async route => {
      await gate
      await route.continue()
    })
    await page.addInitScript(() => localStorage.setItem('ttw-cookie-consent', 'denied'))
    const url = new URL('/analyze-wrapped#' + anchor, process.argv[2] || 'http://localhost:3000')
    await page.goto(url.href, { waitUntil: 'domcontentloaded' })
    const images = page.locator('.step-image img')
    await images.first().waitFor({ state: 'attached' })
    const heights = () => images.evaluateAll(nodes => nodes.map(img => img.offsetHeight))
    const reserved = await heights()
    assert.equal(reserved.length, 4)
    assert.ok(reserved.every(height => height > 0), 'Each screenshot needs space before loading')
    release()
    await images.evaluateAll(nodes => Promise.all(nodes.map(img => {
      img.loading = 'eager'
      return img.decode()
    })))
    assert.deepEqual(await heights(), reserved, 'Decoding screenshots changed the layout')
    console.log(anchor, reserved)
  } finally {
    release()
    await page.close()
  }
}

async function main() {
  const browser = await chromium.launch()
  try {
    for (const anchor of ['upload-section', 'how-to-get-data']) await check(browser, anchor)
  } finally {
    await browser.close()
  }
}

main().catch(error => {
  console.error(error)
  process.exitCode = 1
})
