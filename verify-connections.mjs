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
const browser = await chromium.launch({ executablePath, args: ['--disable-webgl'] })
const errors = []
try {
  for (const [width, height] of [
    [1440, 920],
    [390, 844],
    [805, 805],
    [320, 568],
    [844, 390],
    [568, 320],
    [1024, 768],
  ]) {
    if (process.env.WIDTHS && !process.env.WIDTHS.split(',').includes('' + width)) continue
    const p = await browser.newPage({
      viewport: { width, height },
      hasTouch: width < 1000,
      reducedMotion: 'no-preference',
    })
    p.setDefaultTimeout(6500)
    p.on('pageerror', (e) => errors.push(e.message))
    const status = width === 390 ? 'open' : width === 1440 ? 'reviewed' : 'pending'
    await p.addInitScript(
      (s) => localStorage.setItem('da.case.41', JSON.stringify({ status: s, history: [] })),
      status,
    )
    await p.goto('http://127.0.0.1:' + (process.env.PORT || 4728) + '/#solar-tracker')
    const map = p.locator('.record-map')
    const note = map.locator('.trace-summary')
    const files = map.locator('.trace-open')
    const click = async (el) => (width < 1000 ? el.tap() : el.click())
    const capture = async (name) => {
      if ([1440, 390].includes(width))
        await sharp(await p.screenshot())
          .webp({ quality: 94 })
          .toFile('docs/qa/' + name + '-' + width + '.webp')
    }
    const move = async (t) => {
      await p.evaluate(
        (t) =>
          scrollTo({
            top:
              document.querySelector('.case-run').offsetHeight +
              document.querySelector('.orbit-run').offsetHeight +
              t * document.querySelector('.link-run').offsetHeight,
            behavior: 'instant',
          }),
        t,
      )
      await p.waitForTimeout(745)
    }
    const validate = async () => {
      assert.equal(await map.evaluate((el) => el.inert), false)
      assert.equal(await files.count(), 4)
      const clipped = await map.evaluate((el) => {
        const bounds = el.getBoundingClientRect()
        return [...el.querySelectorAll('.trace-result,.trace-open,.trace-summary,.trace-heading')]
          .filter((n) => {
            let b = n.getBoundingClientRect()
            return (
              b.left < bounds.left - 1 ||
              b.right > bounds.right + 1 ||
              b.top < bounds.top - 1 ||
              b.bottom > bounds.bottom + 1
            )
          })
          .map((n) => n.className + ' ' + n.getBoundingClientRect().bottom)
      })
      assert.deepEqual(clipped, [], 'Bounds ' + width + ' ' + clipped.join())
      assert.match(
        await note.innerText(),
        status === 'open' ? /M. Rao/ : status === 'reviewed' ? /J. Park/ : /engineer must check/i,
      )
      assert.equal(
        await map
          .locator('.wiring .signal')
          .evaluateAll(
            (nodes) =>
              nodes.filter((n) => parseFloat(getComputedStyle(n).strokeDashoffset) === 0).length,
          ),
        4,
      )
    }
    await p.waitForFunction(
      () =>
        document.querySelector('.orbit-layout .planet:last-child').getAttribute('aria-pressed') ===
        'true',
    )
    await click(p.locator('.planet').nth(1))
    assert(await map.evaluate((el) => el.inert))
    await move(0.21)
    await capture('product-flip')
    if ([390, 1440].includes(width)) {
      for (let i = 0; i < 4; i++) {
        await move(0.35 + i * 0.145 + 0.047)
        assert.equal(await note.getAttribute('data-step'), String(i))
        assert(
          await map
            .locator('.scan-rail')
            .nth(i)
            .evaluate((el) => Number(getComputedStyle(el).opacity) > 0.9),
        )
        if (i === 2) await capture('link-scan')
      }
    }
    await move(0.996)
    await validate()
    await capture('linked-records')
    const dialog = p.locator('.source-zoom')
    for (let i = 0; i < 4; i++) {
      await click(files.nth(i))
      assert(await dialog.isVisible())
      assert.equal(
        await dialog.locator('.doc-heading p').innerText(),
        await map.locator('.doc-heading p').nth(i).innerText(),
      )
      assert.equal(
        await dialog.locator('.paper-print').innerText(),
        await map.locator('.paper-print').nth(i).innerText(),
      )
      if (i === 2) {
        await p.waitForTimeout(390)
        await capture('source-detail')
        await p.keyboard.press('ArrowRight')
        assert.match(await dialog.locator('h2').innerText(), /G1/)
        await click(dialog.locator('.zoom-nav button').first())
        assert.match(await dialog.locator('h2').innerText(), /SB-12/)
      }
      await p.keyboard.press('Escape')
      assert(!(await dialog.isVisible()))
    }
    await move(0.53)
    assert.equal(await note.getAttribute('data-step'), '1')
    await move(-0.08)
    assert(await map.evaluate((el) => el.inert))
    assert.equal(await p.locator('.planet').nth(1).getAttribute('aria-pressed'), 'true')
    await click(p.locator('.planet').nth(3))
    await p.locator('.trace-jump').press('Enter')
    await p.waitForFunction(() => document.activeElement.matches('.trace-open'))
    await validate()
    await p.emulateMedia({ reducedMotion: 'reduce' })
    await p.waitForFunction(() => document.querySelector('main>.record-map:not([inert])'))
    await map.scrollIntoViewIfNeeded()
    await validate()
    await click(files.last())
    assert(await dialog.isVisible())
    await click(dialog.locator('.zoom-head button'))
    console.log('Reversible links, inspection and reduced motion OK', width)
    await p.close()
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
