import { chromium } from 'playwright-core'
import fs from 'node:fs'
import sharp from 'sharp'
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
let issues = []
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const capture = process.argv.includes('--capture')
const routes = fs.globSync('dist/**/index.html').map((r) => r.slice(4, -10))
const report = 'docs/qa'
fs.mkdirSync(report, { recursive: true })
const page = await b.newPage({ viewport: { width: 1440, height: 920 }, reducedMotion: 'reduce' })
page.on('pageerror', (err) => issues.push(String(err.stack)))
page.on('request', (r) => {
  if (!r.url().startsWith(origin) && r.url().startsWith('http')) issues.push('external ' + r.url())
})
page.setDefaultTimeout(5000)
async function go(path) {
  await page.goto(origin + path)
  await page.evaluate(() => document.fonts.ready)
}
async function click(sel) {
  await page.locator(sel).first().click()
}
async function shot(file, locator = page) {
  const buf = await locator.screenshot(
    locator === page ? {} : { style: '.mast,.skip{visibility:hidden!important}' },
  )
  await sharp(buf)
    .webp({ quality: 90 })
    .toFile(file + '.webp')
}
try {
  if (capture) {
    for (const [i, hash] of ['configuration', 'reading', 'case-052', 'return'].entries()) {
      await go('/demo/#' + hash)
      if (i === 2) {
        await click('[data-source="4"]')
        await click('[data-do=open]')
      }
      if (i === 3) {
        await click('[data-source="4"]')
        await click('[data-do=review]')
      }
      await shot('assets/product' + i, page.locator('.workspace'))
      await page.setViewportSize({ width: 390, height: 844 })
      await shot('assets/mobile-product' + i, page.locator('.deskgrid article'))
      await page.setViewportSize({ width: 1440, height: 920 })
    }
  } else {
    for (let width of [1440, 390, 320, 768, 1024]) {
      await page.setViewportSize({ width, height: width === 1440 ? 920 : 844 })
      for (let r of routes) {
        await go(r)
        let errors = await page.evaluate(() => {
          const errs = []
          if (document.querySelectorAll('h1').length !== 1) errs.push('h1')
          if (document.body.scrollWidth > innerWidth + 1) errs.push('page width')
          for (let n of document.querySelectorAll(
            'main,header,footer,article,.wrap,button,.controls,.sourcebar,.deskgrid,.record,.filters,h1,h2,h3,.hero,.dmain,.price,nav,.btn',
          ))
            if (n.clientWidth > 0 && n.scrollWidth > n.clientWidth + 3)
              errs.push(n.className + ' ' + n.scrollWidth + '/' + n.clientWidth)
          for (let a of document.links)
            if (a.hash && a.pathname === location.pathname && !document.getElementById(a.hash.slice(1)))
              errs.push('anchor ' + a.href)
          for (let img of document.images)
            if (img.complete && !img.naturalWidth) errs.push('broken image')
          return [...new Set(errs)]
        })
        if (errors.length) issues.push([width, r, errors])
        if (width === 1440) {
          for (let path of await page.evaluate(() => Array.from(document.links, (x) => x.pathname)))
            if (!routes.includes(path)) issues.push('missing ' + path)
        }
        if ([1440, 390].includes(width) && ['/', '/demo/', '/pilot/'].includes(r))
          await shot(report + '/' + width + (r === '/' ? 'home' : r.split('/')[1]))
      }
      console.log('Checked ' + routes.length + ' routes at ' + width)
    }
    await page.setViewportSize({ width: 390, height: 844 })
    await go('/')
    await click('#menu')
    await click('nav summary')
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('#menu').getAttribute('aria-expanded'), 'false')
    await click('.review-jump')
    await click('.ai-rows button:last-child')
    await click('.to-ticket')
    await click('[data-act=read]')
    assert(await page.locator('.reading-sheet').isVisible())
    assert.match(await page.locator('.reading-result').innerText(), /R7[\s\S]*Result recorded/)
    assert(!(await page.locator('.review-seal').isVisible()))
    await page.keyboard.press('Escape')
    assert(!(await page.locator('.reading-sheet').isVisible()))
    await click('[data-act=read]')
    await click('[data-act=reviewed]')
    assert(await page.locator('.review-seal').isVisible())
    assert.equal(
      await page.locator('.review-seal').evaluate((el) => getComputedStyle(el).animationName),
      'none',
    )
    await click('.reading-close')
    assert(!(await page.locator('.review-seal').isVisible()))
    await click('.reading-reopen')
    assert(await page.locator('.review-seal').isVisible())
    await go('/demo/#return')
    assert.equal(await page.locator('[data-do=export]').isEnabled(), true)
    let [f] = await Promise.all([page.waitForEvent('download'), click('[data-do=export]')])
    assert(fs.readFileSync(await f.path(), 'utf8').includes('DEMO · SIMULATED DATA'))
    await click('[data-do=reset]')
    await go('/demo/')
    await click('[data-source="4"]')
    await click('[data-do=review]')
    await shot(report + '/phone-reviewed', page.locator('.workspace'))
    await go('/demo/#case-052')
    await click('[data-source="4"]')
    assert(await page.locator('[data-do=review]').isDisabled())
    await click('[data-do=open]')
    await page.reload()
    assert.match(await page.locator('.badge').innerText(), /Unresolved/)
    assert(await page.locator('[data-do=export]').isDisabled())
    await page.setViewportSize({ width: 1440, height: 920 })
    await shot(report + '/unresolved', page.locator('.workspace'))
    for (const r of ['/pilot/', '/contact/', '/request-demo/']) {
      await go(r)
      await click('form button[type=submit]')
      assert(!(await page.locator('.response').innerText()))
      await page.fill('[name=email]', 'demo@example.org')
      await page.fill('[name=org]', 'Example Clinic')
      for (let sel of await page.locator('select').all()) await sel.selectOption({ index: 1 })
      if (r === '/pilot/') await page.locator('[name=records]').first().check()
      await page.check('[name=permission]')
      await click('form button[type=submit]')
      assert.match(await page.locator('.response').innerText(), /Saved/)
      await page.reload()
      await click('.response summary')
      assert.match(await page.locator('.response').innerText(), /Example Clinic/)
      await click('.response button')
    }
    await go('/')
    await click('[data-site="2"]')
    assert.match(await page.locator('#scope').innerText(), /18 simulated/)
    await shot(report + '/dashboard', page.locator('#dashboard'))
    await click('#reveal')
    assert.match(await page.locator('.file b').innerText(), /located/)
    for (let n of [0, 1, 2, 3]) await click('[data-source="' + n + '"]')
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await go('/')
    for (let y of [0, 310, 910, 1460, 0]) {
      await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y)
      await sleep(y === 310 ? 1900 : 620)
      if (y) await page.waitForSelector('.D.live', { state: 'attached' })
      await shot(report + '/3d-' + y)
    }
    await page.locator('.solar input').press('ArrowRight')
    assert.equal(await page.locator('.solar output').textContent(), '12:30')
    console.log(
      'Passed interactive checks. Layout errors',
      issues.length,
      JSON.stringify(issues.slice(0, 40)),
    )
    if (issues.length) process.exitCode = 1
  }
} finally {
  await b.close()
}
