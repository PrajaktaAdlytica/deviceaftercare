import { chromium } from 'playwright-core'
import fs from 'node:fs'
import os from 'node:os'
import sharp from 'sharp'
import assert from 'node:assert/strict'
const executablePath =
  process.env.CHROME_PATH ||
  fs
    .globSync(
      os.homedir() +
        '/Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-*/chrome-headless-shell',
    )
    .at(-1)
const b = await chromium.launch({ executablePath, args: ['--disable-webgl'] })
const issues = []
try {
  for (const [width, height] of [
    [1440, 920],
    [390, 844],
    [320, 568],
    [844, 390],
    [768, 1024],
    [1024, 768],
    [1280, 720],
    [375, 667],
    [568, 320],
  ]) {
    if (process.env.WIDTHS && !process.env.WIDTHS.split(',').includes(String(width))) continue
    const touch = width < 1000
    const p = await b.newPage({
      reducedMotion: 'no-preference',
      hasTouch: touch,
      viewport: { width, height },
    })
    p.on('pageerror', (e) => issues.push(e.message))
    p.setDefaultTimeout(5000)
    await p.goto('http://127.0.0.1:' + (process.env.PORT || 4728) + '/')
    await p.evaluate(() => document.fonts.ready)
    await p.locator('.D.live').waitFor()
    const panel = p.locator('.helios')
    const visible = p.locator('.orbit-entry:not([hidden])')
    const active = p.locator('.planet[aria-pressed=true]')
    const day = p.locator('.orbit-time input')
    const nodes = p.locator('.planet')
    async function move(t) {
      await p.evaluate(
        (t) =>
          scrollTo({
            top:
              document.querySelector('.case-run').offsetHeight +
              t * document.querySelector('.orbit-run').offsetHeight,
            behavior: 'instant',
          }),
        t,
      )
      await p.waitForTimeout(700)
    }
    async function capture(name) {
      if (width === 1440 || width === 390)
        await sharp(await p.screenshot())
          .webp({ quality: 94 })
          .toFile('docs/qa/' + name + '-' + width + '.webp')
    }
    const check = async (i) => {
      assert.equal(await active.innerText(), await nodes.nth(i).innerText())
      const name = await visible.locator('h2').innerText()
      assert.equal(name, await active.innerText())
      assert.equal(
        await visible.locator('a').first().getAttribute('href'),
        '/products/' + name.toLowerCase().replaceAll(' ', '-') + '/',
      )
      issues.push(
        ...(await panel.evaluate((el, i) => {
          const result = []
          const mast = document.querySelector('.mast').offsetHeight
          for (const q of el.querySelectorAll(
            '.planet b,.planet span,.orbit-entry:not([hidden]) a,.orbit-nav button,.orbit-time input,.orbit-info h2,.orbit-kicker',
          )) {
            if (!q.offsetWidth) continue
            const r = q.getBoundingClientRect()
            const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
            if (
              r.x < 0 ||
              r.y < mast - 1 ||
              r.bottom > innerHeight + 1 ||
              r.right > innerWidth + 1 ||
              !hit ||
              !el.contains(hit)
            )
              result.push([
                innerWidth,
                i,
                q.outerHTML.slice(0, 60),
                r.x,
                r.y,
                r.right,
                r.bottom,
                hit?.tagName,
              ])
          }
          return result
        }, i)),
      )
    }
    await move(0)
    if ([1440, 390].includes(width)) {
      await p.click('[data-act=read]')
      await p.click('[data-act=reviewed]')
      await p.waitForTimeout(650)
      await capture('solar-ticket')
      await move(0.17)
      await capture('solar-transition')
      await move(0)
      assert(await p.locator('.review-seal').isVisible())
    }
    const jump = p.locator('.to-orbit')
    if (height > 500) await jump.click()
    else await jump.press('Enter')
    await p.waitForFunction(() => document.activeElement.matches('.planet'))
    await check(0)
    await capture('solar-tracker')
    for (const [t, i] of [
      [0.615, 1],
      [0.8, 2],
      [0.98, 3],
      [0.59, 1],
    ]) {
      await move(t)
      await check(i)
      if (i === 1 && t === 0.615) await capture('solar-review')
      if (i === 3 && [1440, 390].includes(width))
        assert.match(await visible.innerText(), /Export available/)
    }
    for (const i of [3, 2, 0, 1]) {
      if (touch) await nodes.nth(i).tap()
      else await nodes.nth(i).click()
      await check(i)
    }
    await nodes.nth(1).press('ArrowRight')
    await check(2)
    await p.locator('.orbit-nav button').last().click()
    await check(3)
    await day.press('Home')
    await day.press('ArrowRight')
    assert.equal(await p.locator('.solar output').innerText(), '06:30')
    await move(0.82)
    await check(3)
    assert.equal(await p.locator('.orbit-time output').innerText(), '06:30')
    await move(0)
    assert(await panel.evaluate((el) => el.inert))
    if (width === 390) {
      await p.click('[data-act=reset]')
      await p.click('[data-act=read]')
      await p.click('[data-act=open]')
      await move(0.8)
      assert.match(await visible.innerText(), /M. Rao/)
      await move(1)
      assert.match(await visible.innerText(), /Export on hold/)
    }
    await p.emulateMedia({ reducedMotion: 'reduce' })
    await p.waitForFunction(() => document.querySelector('.helios').parentElement.matches('main'))
    await panel.scrollIntoViewIfNeeded()
    await nodes.nth(0).click()
    await nodes.nth(0).press('End')
    await check(3)
    assert.equal(await visible.evaluate((el) => getComputedStyle(el).animationName), 'none')
    console.log('Verified products, solar slider, ticket and reduced motion', width, issues.length)
    await p.close()
  }
} finally {
  console.log(issues.slice(0, 15))
  await b.close()
}
assert.equal(issues.length, 0)
