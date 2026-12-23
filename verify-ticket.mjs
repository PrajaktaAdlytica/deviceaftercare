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
try {
  const p = await b.newPage({ reducedMotion: 'no-preference' })
  p.setDefaultTimeout(4500)
  p.on('pageerror', (e) => console.log('error', e.message))
  for (const [width, height, path = '/'] of [
    [1440, 920],
    [390, 844],
    [320, 568],
    [844, 390],
    [1024, 768],
    [768, 1024],
    [1440, 920, '/platform/'],
    [390, 844, '/products/'],
  ]) {
    const id = width + (path === '/' ? '' : '-extra')
    await p.setViewportSize({ width, height })
    await p.goto('http://127.0.0.1:' + (process.env.PORT || 4728) + path)
    await p.evaluate(() => document.fonts.ready)
    if (path === '/') {
      await p.locator('.D.live').waitFor()
      await p.evaluate(() =>
        scrollTo({
          top: document.querySelector('.case-run').offsetHeight,
          behavior: 'instant',
        }),
      )
      await p.waitForFunction(
        () => document.querySelector('.machine').style.getPropertyValue('--open') === '1',
      )
    } else {
      await p
        .locator('#ticket')
        .evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
      await p.waitForTimeout(750)
    }
    const sheet = p.locator('.reading-sheet')
    const seal = p.locator('.review-seal')
    await sheet.evaluate((el) => {
      window.ticketEffects = []
      for (const name of ['transitionend', 'animationend'])
        el.addEventListener(name, (event) =>
          window.ticketEffects.push(event.animationName || event.propertyName),
        )
    })
    const effect = async (name) =>
      p.waitForFunction((name) => window.ticketEffects.includes(name), name)
    const capture = async (name) => {
      if (path === '/' && [390, 1440].includes(width))
        await sharp(await p.screenshot())
          .webp({ quality: 94 })
          .toFile('docs/qa/' + name + '-' + width + '.webp')
    }
    await p.locator('#ticket [data-act=read]').click()
    await effect('transform')
    await effect('stroke-dashoffset')
    assert(await sheet.isVisible())
    assert(!(await seal.isVisible()))
    const box = await sheet.boundingBox()
    const mast = await p.locator('.mast').boundingBox()
    assert(
      box.x >= 0 &&
        box.y >= mast.height - 1 &&
        box.x + box.width <= width + 1 &&
        box.y + box.height <= height + 1,
      'RD-41 should fit ' + id + ' ' + JSON.stringify(box),
    )
    await capture('rd-41')
    await p.locator('[data-act=reviewed]').click()
    await effect('press-ink')
    assert(await seal.isVisible())
    assert.match(await p.locator('#ticket').innerText(), /Reviewed by J. Park/)
    await capture('review-stamp')
    await p.locator('.reading-close').click()
    await sheet.waitFor({ state: 'hidden' })
    assert(!(await seal.isVisible()), 'Stamp must leave with the paper')
    await p.locator('[data-act=reset]').click()
    console.log('Slide, highlight and stamp OK', id)
  }
} finally {
  await b.close()
}
