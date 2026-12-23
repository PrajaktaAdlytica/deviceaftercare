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
const errors = []
try {
  for (const [width, height] of [
    [1440, 920],
    [390, 844],
  ]) {
    const p = await b.newPage({ viewport: { width, height }, hasTouch: width < 768 })
    p.setDefaultTimeout(5000)
    p.on('pageerror', (err) => errors.push([p.url(), err.message]))
    for (const path of fs
      .globSync('dist/**/index.html')
      .map((f) => f.slice(4, -10))
      .filter((path) => !['/', '/sign-in/'].includes(path))
      .concat('/unknown/')) {
      await p.goto(origin + path)
      await p.waitForSelector('html.flowing')
      const issues = await p.evaluate(async () => {
        await document.fonts.ready
        const rows = [...document.querySelectorAll('.chapter')]
        const header = document.querySelector('.mast').offsetHeight
        const frame = () => new Promise((resolve) => requestAnimationFrame(resolve))
        await frame()
        await frame()
        const bad = []
        const at = async (i, t) => {
          const target =
            scrollY + rows[i].getBoundingClientRect().top - innerHeight + t * (innerHeight - header)
          scrollTo({ top: target, behavior: 'instant' })
          await frame()
          await frame()
          const active = document.querySelectorAll('.in-flight')
          if (active.length !== 2 || !rows[i].contains(active[1])) bad.push([i, 'missing cut', t])
          if (Math.abs(scrollY - target) > 1.2) bad.push([i, 'distance', scrollY - target])
          if (active[1] && Math.abs(active[1].getBoundingClientRect().top - header) > 1.2)
            bad.push([i, 'pin', t])
        }
        for (let i = 1; i < rows.length; i++) await at(i, 0.46)
        for (let i = rows.length - 1; i > 0; i--) await at(i, 0.7)
        scrollTo({ top: 0, behavior: 'instant' })
        await frame()
        await frame()
        if (document.querySelector('.in-flight')) bad.push('still pinned at top')
        if (document.querySelector('.feature-art [data-flight][style*="transform:"]'))
          bad.push('unrestored layer')
        return bad
      })
      if (issues.length) errors.push([width, path, issues])
      if (await p.locator('[data-frame]').count()) {
        await p.evaluate(() => {
          const row = document.querySelector('[data-frame]').closest('.chapter')
          scrollBy({
            top: row.getBoundingClientRect().top - document.querySelector('.mast').offsetHeight + 2,
            behavior: 'instant',
          })
        })
        const btn = p.locator('[data-pick="1"]')
        await btn.click()
        assert.equal(await btn.getAttribute('aria-pressed'), 'true', path)
        await btn.press('ArrowRight')
        assert.equal(await p.locator('[data-pick="2"]').getAttribute('aria-pressed'), 'true', path)
        assert.equal(await p.locator('.narration p:visible').count(), 1, path)
        const overlap = await p.evaluate(() => {
          const a = document.querySelector('.sequence').getBoundingClientRect(),
            b = document.querySelector('.theatre').getBoundingClientRect()
          return (
            Math.min(a.right, b.right) > Math.max(a.left, b.left) + 1 &&
            Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top) + 1
          )
        })
        if (overlap) errors.push([width, path, 'controls overlap diagram'])
      }
    }
    for (const [path, id] of [
      ['/pilot/', 'intake'],
      ['/pilot/', 'scorecard'],
      ['/pricing/', 'pricing'],
    ]) {
      await p.goto(origin + path)
      await p
        .locator('a[href="#' + id + '"]')
        .first()
        .click()
      await p.waitForTimeout(1300)
      const pos = await p.locator('#' + id).evaluate((el) => el.getBoundingClientRect().top)
      if (Math.abs(pos - 80) > 24) errors.push([path, id, width, pos])
    }
    await p.close()
    console.log('Tested forward and reverse scroll at ' + width)
  }
} finally {
  await b.close()
}
assert.deepEqual(errors, [])
