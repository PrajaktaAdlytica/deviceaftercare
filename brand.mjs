import fs from 'node:fs'
import { openSync } from 'fontkit'
import sharp from 'sharp'
const folder = 'assets/brand/'
fs.mkdirSync(folder, { recursive: true })
const save = (name, data) => fs.writeFileSync(folder + name, data)
const mark = fs.readFileSync('assets/mark.svg', 'utf8').match(/<path .*?\/>/)[0]
const icon = (stroke, x = 0, y = 0, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})" fill="none" stroke="${stroke}" stroke-width="4">${mark}</g>`
const font = openSync('assets/manrope.woff2').getVariation({ wght: 800 })
const { glyphs, positions } = font.layout('DeviceAftercare')
let x = 0
const letters = glyphs
  .map((g, i) => {
    const p = positions[i]
    const path = `<path transform="translate(${x + p.xOffset} ${p.yOffset})" d="${g.path.toSVG()}"/>`
    x += p.xAdvance - 90
    return path
  })
  .join('')
const w = Math.ceil((x + 90) * 0.016)
const word = (color, x, y) =>
  `<g fill="${color}" transform="translate(${x} ${y}) scale(.016 -.016)">${letters}</g>`
const svg = (name, width, height, body) =>
  save(
    name + '.svg',
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}"><title>DeviceAftercare</title>${body}</svg>`,
  )
for (const [name, stroke, ink] of [
  ['primary', '#3971E2', '#222653'],
  ['reverse', '#a7cbff', '#fff'],
  ['navy', '#222653', '#222653'],
  ['white', '#fff', '#fff'],
]) {
  svg('logo-' + name, w + 40, 32, icon(stroke) + word(ink, 40, 27.5))
  svg('stacked-' + name, w, 110, icon(stroke, w / 2 - 32, 2, 2) + word(ink, 0, 105))
  svg('icon-' + name, 32, 32, icon(stroke))
}
for (const [name, bg, fg] of [
  ['favicon', '#222653', '#ffdc55'],
  ['favicon-blue', '#3971E2', '#fff'],
])
  svg(name, 40, 40, `<rect width="40" height="40" rx="9" fill="${bg}"/>` + icon(fg, 4, 4))
const sizes = [16, 32, 48, 180, 192, 512]
const header = Buffer.alloc(54),
  images = []
header[2] = 1
header[4] = 3
let offset = 54
for (const [i, n] of sizes.entries()) {
  const png = await sharp(folder + 'favicon.svg', { density: 1200 })
    .resize(n, n)
    .png()
    .toBuffer()
  save('icon-' + n + '.png', png)
  if (n === 32 || n === 180) fs.writeFileSync('assets/icon-' + n + '.png', png)
  if (i >= 3) continue
  const pos = 6 + i * 16
  header[pos] = header[pos + 1] = n
  header[pos + 4] = 1
  header[pos + 6] = 32
  header.writeUInt32LE(png.length, pos + 8)
  header.writeUInt32LE(offset, pos + 12)
  offset += png.length
  images.push(png)
}
save('favicon.ico', Buffer.concat([header, ...images]))
save(
  'site.webmanifest',
  JSON.stringify(
    {
      name: 'DeviceAftercare',
      short_name: 'DeviceAftercare',
      start_url: '/',
      theme_color: '#222653',
      background_color: '#222653',
      icons: [192, 512].map((n) => ({
        src: '/assets/brand/icon-' + n + '.png',
        sizes: n + 'x' + n,
        type: 'image/png',
      })),
    },
    null,
    2,
  ),
)
fs.copyFileSync('assets/manrope.license', folder + 'Manrope-LICENSE.txt')
save(
  'README.txt',
  'DeviceAftercare\nUse primary on light backgrounds and reverse on dark. Navy and white are single-color variants. All SVG lettering is outlined Manrope ExtraBold. Leave at least half a D of clear space.\nCobalt #3971E2 / Navy #222653 / Ice #A7CBFF / Yellow #FFDC55\nThe ICO contains 16, 32 and 48 px images. Use 180 for Apple touch and 192/512 for web apps.\n',
)
