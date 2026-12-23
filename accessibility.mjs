import { chromium } from 'playwright-core'
import fs from 'node:fs'
import os from 'node:os'
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    fs
      .globSync(
        os.homedir() +
          '/Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-*/chrome-headless-shell',
      )
      .at(-1),
})
const p = await browser.newPage({ reducedMotion: 'reduce' })
const data = {}
for (let path of [...fs.globSync('dist/**/index.html').map((r) => r.slice(4, -10)), '/missing/']) {
  await p.goto('http://127.0.0.1:' + (process.env.PORT || 4728) + path)
  await p.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
  let issues = await p.evaluate(async () =>
    (
      await axe.run({ runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] } })
    ).violations.map((v) => [v.id, v.nodes.map((n) => [n.target.join(), n.failureSummary])]),
  )
  for (let [k, nodes] of issues) for (let [sel, why] of nodes) data[k + ' ' + sel] = why
}
console.log(data)
await browser.close()
if (Object.keys(data).length) process.exitCode = 1
