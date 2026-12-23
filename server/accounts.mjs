// Local server only. The public workbench and its simulated cases are separate.
import { DatabaseSync } from 'node:sqlite'
import { randomBytes, scrypt, timingSafeEqual, createHash } from 'node:crypto'
import { promisify } from 'node:util'
import { mkdirSync, chmodSync } from 'node:fs'
import { join } from 'node:path'
const derive = promisify(scrypt)
const hash = (password, salt) =>
  derive(password, salt, 64, { N: 131072, r: 8, p: 1, maxmem: 160 * 1024 * 1024 })
const id = (token) => createHash('sha256').update(token).digest('hex')
export function accounts(port) {
  const folder = process.env.DA_ACCOUNT_DIR || '.local'
  mkdirSync(folder, { recursive: true, mode: 0o700 })
  const file = join(folder, 'accounts.sqlite')
  const db = new DatabaseSync(file)
  chmodSync(file, 0o600)
  db.exec(`CREATE TABLE IF NOT EXISTS users(email TEXT PRIMARY KEY,salt BLOB NOT NULL, verifier BLOB NOT NULL);
 CREATE TABLE IF NOT EXISTS sessions(key TEXT PRIMARY KEY,email TEXT NOT NULL REFERENCES users,expires INTEGER NOT NULL);`)
  let recent = [],
    busy = false
  return async function account(req, res, action) {
    const reply = (code, data) => {
      res.writeHead(code, {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      })
      res.end(JSON.stringify(data))
    }
    const host = req.headers.host
    if (!['127.0.0.1:' + port, 'localhost:' + port].includes(host)) return reply(403, {})
    const now = Date.now()
    const session = id(
      req.headers.cookie?.match(/(?:^|;\s*)da_session=([a-f0-9]{64})(?:;|$)/)?.[1] || '',
    )
    db.prepare('DELETE FROM sessions WHERE expires<=?').run(now)
    const user = db.prepare('SELECT email FROM sessions WHERE key=?').get(session)
    if (action === 'session' && req.method === 'GET') return reply(200, user || {})
    if (
      req.method !== 'POST' ||
      req.headers.origin !== 'http://' + host ||
      req.headers['content-type'] !== 'application/json'
    )
      return reply(403, { error: 'Use the local sign-in page.' })
    const forget = () => db.prepare('DELETE FROM sessions WHERE key=?').run(session)
    const cookie = (token, maxAge) =>
      res.setHeader(
        'Set-Cookie',
        'da_session=' + token + '; HttpOnly; Path=/; SameSite=Strict; Max-Age=' + maxAge,
      )
    if (action === 'logout') {
      forget()
      cookie('', 0)
      return reply(200, {})
    }
    if (!['register', 'login', 'change'].includes(action)) return reply(404, {})
    if (action === 'change' && !user)
      return reply(401, { error: 'Sign in again to change your password.' })
    let raw = '',
      data
    req.setEncoding('utf8')
    for await (const chunk of req) {
      raw += chunk
      if (raw.length > 4096) return reply(413, { error: 'Check the length of your entries.' })
    }
    try {
      data = JSON.parse(raw)
    } catch {
      return reply(400, { error: 'Invalid request.' })
    }
    const email =
      action === 'change'
        ? user.email
        : typeof data?.email === 'string'
          ? data.email.trim().toLowerCase()
          : ''
    const password = data?.password,
      next = action === 'change' ? data?.next : password
    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      email.length > 254 ||
      typeof password !== 'string' ||
      !password ||
      password.length > 256 ||
      typeof next !== 'string' ||
      next.length > 256
    )
      return reply(400, { error: 'Enter a valid email and password.' })
    if (action !== 'login' && next.length < 15)
      return reply(400, { error: 'Use at least 15 characters for your new password.' })
    recent = recent.filter((t) => t > now - 60000)
    if (busy || recent.length >= 12)
      return reply(429, { error: 'Please wait a moment before trying again.' })
    recent.push(now)
    busy = true
    try {
      const row = db.prepare('SELECT salt,verifier FROM users WHERE email=?').get(email)
      if (action !== 'register') {
        const derived = await hash(password, row?.salt || randomBytes(16))
        if (!row || !timingSafeEqual(derived, row.verifier))
          return reply(401, {
            error:
              action === 'change'
                ? 'Check your current password.'
                : 'Check your email and password and try again.',
          })
      }
      if (action !== 'login') {
        const salt = randomBytes(16),
          verifier = await hash(next, salt)
        if (action === 'register') {
          const result = db
            .prepare('INSERT OR IGNORE INTO users VALUES(?,?,?)')
            .run(email, salt, verifier)
          if (!result.changes)
            return reply(409, { error: 'Unable to create this account. Try signing in.' })
        } else {
          db.prepare('UPDATE users SET salt=?,verifier=? WHERE email=?').run(salt, verifier, email)
          db.prepare('DELETE FROM sessions WHERE email=?').run(email)
        }
      }
      forget()
      const token = randomBytes(32).toString('hex'),
        seconds = data.remember === true ? 604800 : 28800
      db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(id(token), email, Date.now() + seconds * 1000)
      cookie(token, seconds)
      reply(200, { email })
    } finally {
      busy = false
    }
  }
}
