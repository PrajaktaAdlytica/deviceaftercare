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
    await p.goto(base + '/#ai')
    await p.evaluate(() => document.fonts.ready)
    await p.waitForSelector('html.flowing')
    await p.waitForTimeout(450)
    const rows = await p.locator('.chapter').evaluateAll((rows) => rows.map((el) => el.dataset.scene))
    assert.equal(rows.length, 11)
    async function go(name, t) {
      const state = await p.evaluate(
        async ({ name, t }) => {
          const el = document.querySelector('[data-scene="' + name + '"]')
          const top = document.querySelector('.mast').offsetHeight
          scrollTo({
            top: scrollY + el.getBoundingClientRect().top - innerHeight + t * (innerHeight - top),
            behavior: 'instant',
          })
          for (let k = 0; k < 3; k++) await new Promise(requestAnimationFrame)
          const stage = el.querySelector('.chapter-pin').firstElementChild
          const outgoing = document.querySelector('.outgoing')
          const subjects = {
            conflict: '.flowart',
            engineer: '.file',
            roles: '.reviews article',
            scope: '.stats article',
            sample: '.scope-art rect',
            offer: '.record',
            company: '.reviews article',
            trust: '.trust-art',
            questions: '.trust-art',
            invitation: '.closing-art',
            brand: '.logo svg',
          }
          const outgoingSubject = name === 'sample' || name === 'questions'
          const items = [...(outgoingSubject ? outgoing : stage).querySelectorAll(subjects[name])]
          const showing = items.some((node) => {
            const r = node.getBoundingClientRect()
            return (
              r.top < innerHeight &&
              r.bottom > top &&
              r.left < innerWidth &&
              r.right > 0 &&
              +getComputedStyle(node).opacity > 0.45
            )
          })
          return {
            title: name,
            arriving: stage.matches('.incoming'),
            showing,
            sticky:
              getComputedStyle(stage).position === 'sticky' &&
              getComputedStyle(outgoing).position === 'sticky',
            drift: Math.abs(
              (name === 'conflict'
                ? outgoing.querySelector('.lens-story')
                : outgoing
              ).getBoundingClientRect().bottom - innerHeight,
            ),
            mask: getComputedStyle(stage).clipPath,
            top: stage.getBoundingClientRect().top - top,
            wide: document.documentElement.scrollWidth > innerWidth + 1,
            count: document.querySelectorAll('.in-flight').length,
          }
        },
        { name, t },
      )
      const msg = width + ' ' + t + ' ' + JSON.stringify(state)
      assert.ok(
        state.arriving &&
          state.sticky &&
          state.mask === 'none' &&
          state.drift < 1.1 &&
          state.count === 2 &&
          Math.abs(state.top) < 1 &&
          !state.wide,
        msg,
      )
      if (t === 0.5) assert.ok(state.showing, msg)
    }
    for (const row of rows) {
      for (const t of [0.27, 0.5, 0.74, 0.96]) await go(row, t)
      if (
        process.argv.includes('--capture') &&
        [1440, 390].includes(width) &&
        ['invitation', 'brand', 'trust'].includes(row)
      )
        await sharp(await p.screenshot())
          .webp({ quality: 93 })
          .toFile('docs/qa/chapter-' + row + '-' + width + '.webp')
    }
    for (const row of [...rows].reverse()) await go(row, 0.5)
    if ([1440, 390, 320].includes(width)) {
      const click = (s) => p.locator(s).first().click()
      await go('conflict', 0.96)
      await click('.sources button')
      assert.match(await p.locator('.issue h3').innerText(), /MX-052/)
      await go('engineer', 0.96)
      await click('#reveal')
      assert.match(await p.locator('.file b').innerText(), /R7 entry/)
      await go('sample', 0.96)
      await click('.filters [data-site="2"]')
      assert.equal(await p.locator('.donut b').innerText(), '18')
      await go('sample', 0.5)
      assert.equal(
        await p
          .locator('.stats article:first-child .scope-art rect')
          .evaluateAll((els) => els.filter((el) => +getComputedStyle(el).opacity > 0.5).length),
        18,
      )
      await go('offer', 0.96)
      assert.equal(
        await p.locator('.donut').evaluate((el) => el.style.getPropertyValue('--pct')),
        '200deg',
      )
      assert.equal(await p.locator('#pricing .btn').getAttribute('href'), '/pilot/')
      await go('questions', 0.96)
      await click('.faq summary')
      assert.equal(await p.locator('.faq details[open]').count(), 1)
      await go('invitation', 0.96)
      await p.locator('.closing a').last().focus()
      await p.keyboard.press('Tab')
      await p.waitForTimeout(150)
      assert.equal(await p.locator('footer :focus').count(), 1)
      assert.ok(await p.locator('footer').evaluate((el) => +getComputedStyle(el).opacity > 0.458))
      await click('#motion')
      await p.waitForSelector('html.still:not(.flowing)')
      assert.equal(await p.locator('.in-flight').count(), 0)
      await click('#motion')
      await p.waitForSelector('html.flowing')
      await go('sample', 0.96)
      assert.equal(await p.locator('.donut b').innerText(), '18')
    }
    console.log(width + ' × ' + height + ' passed')
    await p.close()
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
