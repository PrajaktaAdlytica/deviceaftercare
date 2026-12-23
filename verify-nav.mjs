import { chromium } from 'playwright-core'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import os from 'node:os'
const origin = 'http://127.0.0.1:' + (process.env.PORT || '4728')
const chrome =
  process.env.CHROME_PATH ||
  fs
    .globSync(
      os.homedir() +
        '/Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-*/chrome-headless-shell',
    )
    .at(-1)
const b = await chromium.launch({ executablePath: chrome, args: ['--enable-unsafe-swiftshader'] })
try {
  for (const width of [1440, 390, 1024]) {
    const mobile = width <= 1000
    const p = await b.newPage({ viewport: { width, height: 844 }, hasTouch: mobile })
    p.setDefaultTimeout(2800)
    const act = (loc) => (mobile ? loc.tap() : loc.click())
    await p.goto(origin + '/products/device-configuration/')
    const destinations = await p
      .locator('header a')
      .evaluateAll((nodes) => [...new Set(nodes.map((a) => a.pathname))])
    for (const path of destinations) {
      if (new URL(p.url()).pathname === path) await p.goto(origin + '/products/')
      await p.evaluate(() => {
        const el = document.querySelectorAll('.chapter')[1]
        if (el)
          window.scrollBy({
            top: el.getBoundingClientRect().top - innerHeight * 0.56,
            behavior: 'instant',
          })
      })
      const isMenu = await p.locator('nav a[href="' + path + '"]').count()
      if (mobile && isMenu) await act(p.locator('#menu'))
      const anchor = p.locator('header a[href="' + path + '"]')
      if (!(await anchor.filter({ visible: true }).count())) {
        const summary = p
          .locator('header details')
          .filter({ has: p.locator('a[href="' + path + '"]') })
          .locator('summary')
        await act(summary)
      }
      try {
        await act(anchor.filter({ visible: true }).first())
        await p.waitForURL(origin + path)
        await p.locator('h1').waitFor()
      } catch (e) {
        console.log(width, path, e.message.slice(0, 450))
        throw e
      }
    }
    console.log(width, 'navbar destinations', destinations.length)
    await p.goto(origin + '/products/device-configuration/')
    if (mobile) await act(p.locator('#menu'))
    await act(p.locator('.nav-group>a[href="/products/"]'))
    await p.waitForURL(origin + '/products/')
    if (mobile) await act(p.locator('#menu'))
    await act(p.locator('.nav-group>a[href="/about/"]'))
    await p.waitForURL(origin + '/about/')
    if (mobile) await act(p.locator('#menu'))
    await p.locator('summary[aria-label="Show products links"]').press('ArrowDown')
    assert.equal(await p.locator('header :focus').getAttribute('href'), '/products/')
    await p.keyboard.press('Escape')
    await act(p.locator('footer a[href="/products/exception-queue/"]'))
    await p.waitForURL(origin + '/products/exception-queue/')
    await p.close()
  }
} finally {
  await b.close()
}
