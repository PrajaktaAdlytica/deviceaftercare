import { chromium } from 'playwright-core'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import os from 'node:os'
const chrome =
  process.env.CHROME_PATH ||
  fs
    .globSync(
      os.homedir() +
        '/Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-*/chrome-headless-shell',
    )
    .at(-1)
import { fork } from 'node:child_process'
import { once } from 'node:events'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
const dir = fs.mkdtempSync(join(os.tmpdir(), 'da-accounts-'))
const port = process.env.TEST_PORT || '49126'
const origin = 'http://127.0.0.1:' + port
const server = fork('serve.mjs', {
  env: { ...process.env, DA_ACCOUNT_DIR: dir, PORT: port },
  silent: true,
})
let b
try {
  await Promise.race([
    once(server.stdout, 'data'),
    once(server, 'exit').then(() => {
      throw Error('Test server did not start')
    }),
  ])
  b = await chromium.launch({ executablePath: chrome })
  for (const width of [1440, 390]) {
    const p = await b.newPage({ viewport: { width, height: 860 } })
    p.setDefaultTimeout(4000)
    const email = 'local-' + width + '@example.org',
      pass = randomUUID(),
      newpass = randomUUID()
    const submit = () => p.locator('[type=submit]').click()
    const member = () => p.getByText(email, { exact: true }).waitFor()
    const click = (label) => p.getByRole('button', { name: label, exact: true }).click()
    await p.goto(origin + '/sign-in/')
    await click('Create account')
    await p.fill('#email', email)
    await p.fill('#pass', pass)
    await click('Show password')
    assert.equal(await p.locator('#pass').getAttribute('type'), 'text')
    await p.check('[name=remember]')
    await submit()
    await member()
    assert(
      (await p.context().cookies()).some(
        (c) => c.name === 'da_session' && c.httpOnly && c.expires > Date.now() / 1000 + 6 * 86400,
      ),
    )
    await p.reload()
    await member()
    await click('Change password')
    await p.fill('#pass', pass)
    await p.fill('#newpass', newpass)
    await submit()
    await p.getByText('Password updated.').waitFor()
    await click('Sign out')
    await p.getByText('Signed out.').waitFor()
    await p.fill('#email', email)
    await p.fill('#pass', pass)
    await submit()
    await p.getByText(/Check your email/).waitFor()
    await p.fill('#pass', newpass)
    await p.press('#pass', 'Enter')
    await member()
    await p.goto(origin + '/products/')
    await p
      .locator('.mast a[href="/sign-in/"]')
      .filter({ hasText: 'Account' })
      .first()
      .waitFor({ state: 'attached' })
    await p.goto(origin + '/sign-in/')
    await click('Sign out')
    await p.getByText('Signed out.').waitFor()
    assert(!(await p.request.get(origin + '/api/account/session').then((r) => r.json())).email)
    await p.close()
    console.log('Account checks passed at ' + width)
  }
} finally {
  await b?.close()
  if (server.exitCode === null) {
    server.kill()
    await once(server, 'exit')
  }
  fs.rmSync(dir, { recursive: true, force: true })
}
