import { chromium } from 'playwright-core'
import fs from 'node:fs'
import os from 'node:os'
import sharp from 'sharp'
import assert from 'node:assert/strict'
fs.mkdirSync('docs/qa/signal',{recursive:true})
const chrome = fs
  .globSync(
    os.homedir() +
      '/Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-*/chrome-headless-shell',
  )
  .at(-1)
const b = await chromium.launch({ executablePath: chrome, args: ['--enable-unsafe-swiftshader'] })
try {
  await Promise.all(
    [
      [1440, 920],
      [679, 805],
      [390, 844],
    ].map(async ([width, height]) => {
      const p = await b.newPage({ viewport: { width, height } })
      p.on('pageerror', (e) => console.log('ERROR', e))
      p.on('console', (e) => {
        if (e.type() !== 'log') console.log(e.text().slice(0, 90))
      })
      await p.goto('http://127.0.0.1:4728/')
      const layer = p.locator('.signal-film')
      for (let t of [0.62, 2.89, 3.73, 4.49, 5.32, 5.9, 6.25]) {
        if (t < 6.12)
          await p.waitForFunction(
            (t) =>
              Number(document.querySelector('.signal-film').style.getPropertyValue('--played')) >=
              t / 6.12,
            t,
            { timeout: 8500 },
          )
        else await layer.waitFor({ state: 'hidden' })
        const data = await p.screenshot()
        await sharp(data)
          .resize(440, 300, { fit: 'contain', background: '#111' })
          .jpeg({ quality: 88 })
          .toFile('docs/qa/signal/i' + width + '-' + t + '.jpg')
      }
      console.log(width, 'loaded', await p.locator('.D').getAttribute('class'))
      await p.locator('#show-signal').click({ timeout: 3000 })
      await layer.waitFor({ state: 'visible', timeout: 2000 })
      await p.keyboard.press('Escape')
      assert(await layer.isHidden())
      await p.locator('#inspect').click()
      await p.waitForFunction(
        () => document.querySelector('.machine').style.getPropertyValue('--open') > 0.29,
      )
      console.log(width, 'OK')
    }),
  )
} finally {
  await b.close()
}
