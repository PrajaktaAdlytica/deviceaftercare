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
const base = 'http://127.0.0.1:' + (process.env.PORT || 4728)
try {
  for (const [width, height] of [
    [1440, 920],
    [390, 844],
    [805, 805],
    [320, 568],
    [568, 320],
    [1024, 768],
    [844, 390],
    [768, 1024],
  ]) {
    if (process.env.WIDTHS && !process.env.WIDTHS.split(',').includes('' + width)) continue
    const p = await browser.newPage({ viewport: { width, height }, hasTouch: width < 1000 })
    p.on('pageerror', (e) => errors.push(e.message))
    p.setDefaultTimeout(6500)
    const status = width === 1440 ? 'reviewed' : width === 390 ? 'open' : 'pending'
    await p.addInitScript(
      (status) => localStorage.setItem('da.case.41', JSON.stringify({ status, history: [] })),
      status,
    )
    await p.goto(base + '/#solution')
    await p.evaluate(() => document.fonts.ready)
    const map = p.locator('.record-map')
    const lens = p.locator('.lens-story')
    const buttons = lens.locator('button')
    const click = async (el) => (width < 1000 ? el.tap() : el.click())
    const save = async (name) => {
      if ([1440, 390].includes(width))
        await sharp(await p.screenshot())
          .webp({ quality: 94 })
          .toFile('docs/qa/' + name + '-' + width + '.webp')
    }
    const frame = async (f) => {
      await p.evaluate((f) => {
        const length = (k) => document.querySelector('.' + k + '-run').offsetHeight
        scrollTo({
          top: length('case') + length('orbit') + length('link') + length('lens') * f,
          behavior: 'instant',
        })
      }, f)
      await p.waitForTimeout(700)
    }
    const step = async (i) => {
      await p.waitForFunction(
        (i) =>
          document.querySelectorAll('.lens-steps button')[i].getAttribute('aria-pressed') ===
            'true' &&
          Number(document.querySelectorAll('.lf-slice')[i].getAttribute('height')) === 478,
        i,
      )
      const failures = await lens.evaluate((el) => {
        const r = el.getBoundingClientRect()
        return [
          ...el.querySelectorAll(
            '.lens-title,.lens-visual,.lens-steps button,.lens-note[aria-hidden=false],.lens-cta',
          ),
        ]
          .filter((n) => {
            const b = n.getBoundingClientRect()
            return (
              b.top < r.top - 1 ||
              b.bottom > r.bottom + 1 ||
              b.left < r.left - 1 ||
              b.right > r.right + 1 ||
              (n.matches('.lens-note') && n.scrollHeight > n.clientHeight + 2)
            )
          })
          .map((n) => [
            n.className,
            n.scrollHeight,
            n.clientHeight,
            n.getBoundingClientRect().bottom,
          ])
      })
      assert.deepEqual(failures, [], width + ' step ' + i + ' ' + JSON.stringify(failures))
    }
    const settled = async (f) =>
      p.waitForFunction((f) => {
        const height = (k) => document.querySelector('.' + k + '-run').offsetHeight
        return (
          Math.abs(
            scrollY - height('case') - height('orbit') - height('link') - f * height('lens'),
          ) < 1
        )
      }, f)
    await settled(0)
    await p.waitForFunction(
      () =>
        document.querySelector('.trace-summary').dataset.step === '4' &&
        !document.querySelector('.record-map').inert,
    )
    assert.equal(await map.evaluate((el) => el.inert), false)
    await frame(0.14)
    await save('lens-handoff')
    await frame(0.36)
    await step(0)
    assert(await map.evaluate((el) => el.inert))
    await save('document-ai')
    if ([1440, 390].includes(width)) {
      await frame(0.46)
      assert(Number(await lens.locator('.lf-sweep').getAttribute('opacity')) > 0.8)
      await save('lens-scan')
    }
    await frame(0.54)
    await step(1)
    await click(buttons.nth(2))
    await settled(0.72)
    await step(2)
    await save('lens-reading')
    await buttons.nth(2).press('ArrowRight')
    await settled(0.9)
    await step(3)
    assert.equal((await lens.locator('[data-verdict]').textContent()).toLowerCase(), status)
    await save('lens-decision')
    // Return to the fully connected map just before the two scenes meet.
    await frame(-0.015)
    await p.waitForFunction(
      () =>
        !document.querySelector('.record-map').inert &&
        document.querySelector('.lens-story').style.visibility === 'hidden',
    )
    assert.equal(
      await map
        .locator('.trace-file')
        .first()
        .evaluate((el) => el.style.transform),
      '',
    )
    await click(map.locator('.trace-open').last())
    assert(await p.locator('.source-zoom').isVisible())
    await p.keyboard.press('Escape')
    await p.locator('.lens-jump').press('Enter')
    await p.waitForFunction(() => document.activeElement.matches('.lens-steps button'))
    await step(0)
    await p.emulateMedia({ reducedMotion: 'reduce' })
    await p.waitForFunction(() => document.querySelector('main>.lens-story:not([inert])'))
    await lens.scrollIntoViewIfNeeded()
    for (const i of [3, 0, 1, 2]) {
      await click(buttons.nth(i))
      await step(i)
    }
    await click(p.locator('.lens-cta'))
    await p.waitForURL(base + '/demo/#reading')
    assert.match(await p.locator('.sourceview').innerText(), /RD-41/)
    console.log(width, 'OK')
    await p.close()
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
