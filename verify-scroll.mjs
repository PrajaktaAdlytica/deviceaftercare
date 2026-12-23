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
// Drive actual wheel events through the cuts, including both directions.
// The live edge of each pin should stay fixed during motion and after rest.
try {
  for (const [width, height] of [
    [1440, 920],
    [390, 844],
  ]) {
    const p = await browser.newPage({ viewport: { width, height } })
    p.on('pageerror', (e) => errors.push(String(e)))
    await p.goto(base + '/#ai')
    await p.evaluate(() => document.fonts.ready)
    await p.waitForTimeout(500)
    const setup = await p.evaluate(() => {
      const rows = Array.from(document.querySelectorAll('.chapter'))
      const head = document.querySelector('.mast').offsetHeight
      const h = innerHeight - head
      const origin = rows[0].getBoundingClientRect().top + scrollY - innerHeight
      const total = document.documentElement.scrollHeight
      const log = {
        frames: 0,
        drift: 0,
        delta: 0,
        visited: new Set(),
        time: [],
        byScene: {},
        last: null,
      }
      window.motionTest = log
      function tick(t) {
        const el = document.querySelector('.chapter .incoming')
        if (el) {
          const r = el.getBoundingClientRect(),
            row = el.closest('.chapter')
          const x = row.getBoundingClientRect().top
          if (x > head + 2 && x < innerHeight - 2) {
            log.frames++
            log.visited.add(row.dataset.scene)
            log.drift = Math.max(log.drift, Math.abs(r.top - head))
            log.delta = Math.max(log.delta, Math.abs(document.documentElement.scrollHeight - total))
            if (log.last) {
              log.time.push(t - log.last)
              ;(log.byScene[row.dataset.scene] ??= []).push(t - log.last)
            }
          }
        }
        log.last = t
        requestAnimationFrame(tick)
      }
      scrollTo({ top: origin, behavior: 'instant' })
      requestAnimationFrame(tick)
      return { origin, step: Math.ceil(h / 7), end: total - innerHeight }
    })
    const ticks = Math.ceil((setup.end - setup.origin) / setup.step)
    for (const dir of [1, -1]) {
      for (let k = 0; k < ticks; k++) await p.mouse.wheel(0, dir * setup.step)
      await p.waitForTimeout(350)
    }
    const report = await p.evaluate(() => {
      const { frames, drift, delta, visited, time } = window.motionTest
      time.sort((a, b) => a - b)
      return {
        frames,
        drift,
        delta,
        visited: visited.size,
        scene: Object.fromEntries(
          Object.entries(window.motionTest.byScene).map(([key, v]) => [
            key,
            Math.round(v.reduce((a, b) => a + b) / v.length),
          ]),
        ),
        median: Math.round(time[Math.floor(time.length / 2)]),
        p95: Math.round(time[Math.floor(0.95 * time.length)]),
      }
    })
    console.log(width, report)
    assert.ok(report.drift < 1.1 && report.delta < 1.1 && report.visited === 11)
    await p.close()
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
