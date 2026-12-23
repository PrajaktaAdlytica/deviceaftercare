import { chromium } from 'playwright-core'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import os from 'node:os'
import sharp from 'sharp'
import { hardwareRate, sourceStop } from './src/inspection.js'
const chrome =
  process.env.CHROME_PATH ||
  fs
    .globSync(
      os.homedir() +
        '/Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-*/chrome-headless-shell',
    )
    .at(-1)
for (const gpu of [true, false]) {
  const browser = await chromium.launch({
    executablePath: chrome,
    args: [gpu ? '--enable-unsafe-swiftshader' : '--disable-webgl'],
  })
  try {
    const errors = []
    const p = await browser.newPage({ reducedMotion: 'no-preference' })
    p.setDefaultTimeout(6000)
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    for (const [width, height] of gpu
      ? [
          [1440, 920],
          [390, 844],
          [320, 568],
          [1024, 768],
          [844, 390],
        ]
      : [[390, 844]]) {
      await p.setViewportSize({ width, height })
      await p.goto('http://127.0.0.1:' + (process.env.PORT || 4728) + '/')
      await p.evaluate(() => document.fonts.ready)
      await p.locator(gpu ? '.D.hardware' : '.D.live').waitFor()
      const runway = await p.evaluate(() => document.querySelector('.case-run').offsetHeight)
      const stage = p.locator('.machine')
      const move = async (fraction) => {
        const top = Math.round(fraction * runway)
        await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), top)
        await settle(top / runway)
      }
      const settle = async (t) =>
        p.waitForFunction(
          (t) =>
            Math.abs(
              Number(document.querySelector('.machine').style.getPropertyValue('--open')) - t,
            ) < 0.00001,
          t,
        )
      const frames = {},
        states = {}
      const shots = [
        0,
        0.25 / hardwareRate,
        0.5 / hardwareRate,
        0.69 / hardwareRate,
        0.552,
        0.677,
        0.743,
        0.87,
        0.928,
      ]
      for (const step of [...shots, 1, ...shots.reverse()]) {
        await move(step)
        if (step === 0.5 / hardwareRate) {
          const names = await p.locator('.callouts text').evaluateAll((nodes) =>
            nodes.map((n) => {
              const box = n.getBoundingClientRect()
              return (
                box.left >= 0 &&
                box.right <= innerWidth &&
                box.bottom <= innerHeight &&
                box.top >= document.querySelector('.mast').offsetHeight &&
                n.style.opacity === '1'
              )
            }),
          )
          assert.equal(names.filter(Boolean).length, 9, 'All labels should be legible')
        }
        if (step === 0.552 || step === 0.743) {
          const beam = p.locator('.case-paper[aria-hidden=false] .scan-rail')
          assert(await beam.evaluate((el) => Number(getComputedStyle(el).opacity) > 0.8))
        }
        if (step === 0.87) {
          assert.match(await p.locator('.scan-finding').innerText(), /No R7 entry on G1/i)
          assert.equal(await p.locator('#ticket').evaluate((el) => el.inert), true)
          assert.equal(
            await p.locator('.case-paper[aria-hidden=false]').getAttribute('aria-label'),
            'G1 · Signed',
          )
        }
        if (step === 1) {
          const cta = await p.locator('#ticket [data-act=read]').boundingBox()
          assert(
            cta.y + cta.height <= height && cta.x + cta.width <= width,
            'Reading must be visible',
          )
        }
        if (gpu && [390, 1440].includes(width) && [0.552, 0.87, 1].includes(step)) {
          const name =
            step === 1 ? 'interactive-ticket' : step === 0.87 ? 'b2-review' : 'source-scan'
          await sharp(await p.screenshot())
            .webp({ quality: 94 })
            .toFile('docs/qa/' + name + '-' + width + '.webp')
        }
        const rect = await stage.boundingBox()
        // A locator screenshot scrolls a partly visible element into view,
        // which itself advances the scroll timeline on short phones.
        const header = await p.locator('.mast').boundingBox()
        const top = Math.max(header.height, rect.y)
        const pixels = await p.screenshot({
          clip: { ...rect, y: top, height: Math.min(height, rect.y + rect.height) - top },
        })
        const state = await p
          .locator('#story')
          .evaluate((el) => [
            el.querySelector('.machine').getAttribute('style'),
            el.querySelector('.module-scope').getAttribute('style'),
            ...[...el.querySelectorAll('.callouts path')].map((path) => [
              path.getAttribute('d'),
              path.style.strokeDashoffset,
            ]),
            el.querySelector('.ai-shot').hidden
              ? null
              : [
                  el.querySelector('.ai-excerpt').innerText,
                  ...[...el.querySelectorAll('.case-paper')].map((sheet) =>
                    sheet.getAttribute('style'),
                  ),
                ],
          ])
        if (frames[step]) {
          assert.deepEqual(
            state,
            states[step],
            'Scene must return to the same coordinates and source',
          )
          const a = await sharp(frames[step]).raw().toBuffer()
          const b = await sharp(pixels).raw().toBuffer()
          assert.equal(a.length, b.length)
          // Allow two channel levels for Chromium gradient dithering.
          const maximum = a.reduce((m, c, i) => Math.max(m, Math.abs(c - b[i])), 0)
          // Composited gradients and rotated tick marks have fractional
          // coverage in the second shot. Compare aggregate drift there.
          if (step > 0.5 / hardwareRate) {
            const mean = a.reduce((sum, c, i) => sum + Math.abs(c - b[i]), 0) / a.length
            assert(mean < 0.25, 'Reverse image drift at ' + step + ' of ' + mean)
          } else assert(maximum <= 2, 'Reverse image drift at ' + step + ' of ' + maximum)
        } else {
          frames[step] = pixels
          states[step] = state
        }
        if (step > 0) {
          // The full stage now spans the copy too. On a short phone, the copy
          // scrolls under the mast, leaving the active camera frame below.
          const visibleTop = await stage.evaluate(
            (el) => parseFloat(el.style.getPropertyValue('--caption-top')) - 20,
          )
          assert(rect.y + visibleTop >= header.height - 1 && rect.y + rect.height <= height)
        }
        if (gpu && width === 1440 && step <= 0.5 / hardwareRate)
          await sharp(pixels)
            .webp({ quality: 95 })
            .toFile('docs/qa/option-d-' + step * 2 * hardwareRate + '.webp')
      }
      assert(!frames[0].equals(frames[1]))
      await p.evaluate(async (d) => {
        for (const pos of [0.62, 0.32, 0.9, 0.25, 0.05]) {
          scrollTo({ top: d * pos, behavior: 'instant' })
          await new Promise(requestAnimationFrame)
        }
      }, runway)
      await move(0)
      await p.locator('#inspect').click()
      await settle(Math.round((runway * 0.5) / hardwareRate) / runway)
      await p.locator('#inspect').click()
      await settle(0)
      await p.emulateMedia({ reducedMotion: 'reduce' })
      await p.waitForSelector('html.still')
      await p.locator('#inspect').click()
      await settle(0.5 / hardwareRate)
      await p.locator('#inspect').click()
      await settle(0)
      await p.locator('.review-jump').click()
      await settle(sourceStop(0))
      const rows = p.locator('.ai-rows button')
      await rows.nth(2).press('Enter')
      await settle(sourceStop(2))
      assert.match(await p.locator('.ai-excerpt').innerText(), /guidance associates/)
      await p.locator('.to-ticket').click()
      await settle(1)
      await p.locator('#ticket [data-act=read]').click()
      assert(
        await p.locator('#ticket').evaluate((el) => el.scrollWidth <= el.clientWidth + 2),
        'Both decisions should fit inside the ticket',
      )
      assert(await p.locator('.reading-sheet').isVisible())
      await p.locator('#ticket [data-act=open]').click()
      assert(await p.locator('.open-note').isVisible())
      assert(!(await p.locator('.review-seal').isVisible()))
      assert.match(await p.locator('#ticket').innerText(), /Unresolved/)
      await p.locator('#ticket [data-act=reset]').click()
      await p.locator('.from-ticket').click()
      await settle(sourceStop(3))
      await p.locator('.device-jump').click()
      await settle(0.5 / hardwareRate)
      await p.emulateMedia({ reducedMotion: 'no-preference' })
      console.log('Reversible frames, controls, reduced motion OK', width, gpu ? 'WebGL' : 'canvas')
    }
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}
