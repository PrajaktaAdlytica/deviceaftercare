import { accounts } from './server/accounts.mjs'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, resolve } from 'node:path'
const root = resolve('dist'),
  port = Number(process.env.PORT || 4728)
const account = accounts(port)
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain',
}
createServer(async (req, res) => {
  try {
    let path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    if (path.startsWith('/api/account/')) {
      try {
        await account(req, res, path.slice('/api/account/'.length))
      } catch {
        res.writeHead(500, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ error: 'The local account service is unavailable.' }))
      }
      return
    }
    if (!extname(path) && !path.endsWith('/')) path += '/'
    const file = resolve(root, '.' + path + (path.endsWith('/') ? 'index.html' : ''))
    if (!file.startsWith(root + '/')) throw Error()
    const data = await readFile(file)
    res.writeHead(200, {
      'Content-Type': types[extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    })
    res.end(data)
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/html' })
    res.end(await readFile(root + '/404.html').catch(() => 'Not found'))
  }
}).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port))
