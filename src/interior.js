// Fictional MX-041 internal surfaces. All coordinates share the studio projection.
// Raised packages and fasteners use the same outlines as their printed footprints.
export function internals() {
  const maps = {},
    relief = []
  let g,
    seed = 1234
  const rnd = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296
  function surface(key) {
    const map = document.createElement('canvas')
    map.width = 1152
    map.height = 1440
    maps[key] = map
    g = map.getContext('2d')
    g.scale(1.32, 1.32)
  }
  function shade(x, y, w, h, colors) {
    let a = g.createLinearGradient(x, y, x + w, y + h)
    colors.forEach((c, i) => a.addColorStop(i / (colors.length - 1), c))
    return a
  }
  function rect(x, y, w, h, r, fill, line, lw = 1) {
    g.beginPath()
    g.roundRect(x, y, w, h, r)
    if (fill) {
      g.fillStyle = fill
      g.fill()
    }
    if (line) {
      g.strokeStyle = line
      g.lineWidth = lw
      g.stroke()
    }
  }
  const metal = (x, y, w, h) =>
    shade(x, y, w, h, ['#737d89', '#f6f9ff', '#a8b2bf', '#f4f5f5', '#76818a'])
  const gold = (x, y, w, h) => shade(x, y, w, h, ['#bc7f2b', '#ffdd7b', '#ae6411', '#ffe49a'])
  function text(s, x, y, size = 10, c = '#e8f1f5') {
    g.font = 'bold ' + size + 'px monospace'
    g.fillStyle = c
    g.fillText(s, x, y)
  }
  function raised(name, x, y, w, h, r, thickness, color) {
    relief.push({ name, x, y, w, h, r, thickness, color })
  }
  function screw(key, x, y, r = 14) {
    rect(x - r - 2, y - r + 2, 2 * r + 4, 2 * r + 4, r + 2, '#14182360')
    rect(x - r, y - r, r * 2, r * 2, r, metal(x - r, y - r, r * 2, r * 2), '#414752', 1)
    rect(x - r * 0.62, y - r * 0.62, r * 1.24, r * 1.24, r, '#3f4652', '#d7dfeb')
    rect(x - r * 0.38, y - r * 0.38, r * 0.76, r * 0.76, r, '#141b2a')
    raised(key, x - r, y - r, r * 2, r * 2, r, 11, 0x838d9b)
  }
  surface('housing')
  g.fillStyle = shade(0, 185, 370, 750, ['#fffefb', '#c6c2bb', '#f9f7ed', '#aba7a0'])
  g.fillRect(0, 0, 852, 1050)
  rect(67, 237, 666, 666, 77, '#eeeae3', '#fff', 4)
  rect(
    83,
    251,
    636,
    634,
    66,
    shade(110, 270, 410, 550, ['#585960', '#afa99d', '#dedbd5', '#898887']),
    '#919196',
    3,
  )
  rect(112, 272, 598, 590, 52, shade(350, 274, 15, 400, ['#48474a', '#9b968e', '#d0cbc0']))
  rect(
    137,
    295,
    568,
    556,
    42,
    shade(135, 320, 300, 506, ['#65605c', '#bdb7ad', '#dad7cd']),
    '#cbc7c0',
    3,
  )
  for (let i = 0; i < 5; i++) {
    rect(182 + 103 * i, 313, 6, 530, 3, '#8d877e', '#dedad0')
    rect(145, 345 + 115 * i, 542, 5, 2, '#8d877e', '#d4cfc8')
  }
  rect(
    207,
    359,
    410,
    400,
    23,
    shade(280, 358, 0, 410, ['#63605f', '#cac3b7', '#b5b1aa']),
    '#eee9df',
    3,
  )
  for (let i = 0; i < 14; i++)
    for (let j = 0; j < 2; j++)
      rect(254 + j * 169, 418 + i * 17, 134, 8, 4, '#353639', '#d9d5cb', 1)
  for (const x of [137, 665])
    for (const y of [311, 555, 819]) {
      rect(x - 24, y - 24, 48, 48, 24, '#dfdbd4', '#ebe9de', 2)
      screw('housing', x, y, 16)
    }
  rect(325, 695, 194, 37, 3, '#eceae4')
  text('MX-041    /    SERIES 04', 342, 718, 11, '#424754')
  surface('shield')
  g.fillStyle = metal(0, 324, 730, 140)
  g.fillRect(0, 0, 810, 976)
  for (let j = 0; j < 1700; j++) {
    g.fillStyle = rnd() > 0.5 ? '#ffffff1c' : '#0b193013'
    g.fillRect(400 * rnd(), 240 + 650 * rnd(), 500 * rnd(), 0.85)
  }
  rect(129, 293, 544, 526, 38, null, '#838d98', 5)
  rect(132, 297, 541, 522, 35, null, '#fcfcff', 2)
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 13; i++) {
      rect(175 + 153 * j, 345 + i * 16, 121, 8, 4, '#2d3949', '#f8f8f7', 1.5)
      rect(175 + 153 * j, 345 + i * 16, 121, 3, 1, '#141a24')
    }
  rect(
    184,
    591,
    423,
    164,
    16,
    shade(220, 620, 310, 125, ['#818894', '#d5d8df', '#f7f8fc', '#959daa']),
    '#ffffff',
    2,
  )
  for (let i = 0; i < 4; i++)
    rect(211, 618 + i * 31, 366, 11, 5, metal(220, 616 + i * 31, 0, 12), '#838993')
  for (const x of [147, 652]) for (const y of [312, 797]) screw('shield', x, y, 13)
  surface('logic')
  const ink = '#080f1d',
    white = '#dbe1df',
    navy = '#0a2c49'
  g.fillStyle = shade(60, 280, 680, 550, ['#10527a', '#103955', '#0b263f', '#124166'])
  g.fillRect(0, 0, 820, 950)
  rect(110, 296, 583, 531, 23, null, '#afcfcc', 2)
  // Routed bundles, pads, vias and silkscreen.
  for (let j = 0; j < 21; j++) {
    const x = 150 + rnd() * 480,
      y = 310 + rnd() * 430
    g.save()
    g.translate(x, y)
    g.rotate((j * Math.PI) / 2)
    for (let k = 0; k < 9; k++) {
      g.strokeStyle = j % 3 ? '#54b3b176' : '#d2b2668f'
      g.lineWidth = 1.35
      g.beginPath()
      g.moveTo(k * 4, -125)
      g.lineTo(k * 4, 8 - k * 2)
      g.lineTo(k * 4 + 44, 52 - k * 2)
      g.lineTo(k * 4 + 44, 140)
      g.stroke()
      rect(k * 4 + 42, 138, 4, 4, 2, '#ecc271')
    }
    g.restore()
  }
  for (let i = 0; i < 345; i++) {
    const x = 120 + Math.floor(rnd() * 56) * 10,
      y = 304 + Math.floor(rnd() * 51) * 10
    rect(x, y, 4, 4, 2, ink, '#e1bd74', 1)
  }
  function chip(x, y, w, h, title) {
    rect(x - 8, y - 8, w + 16, h + 16, 3, navy, '#afc5d5')
    for (let i = 4; i < w - 3; i += 5)
      for (let k of [y - 7, y + h]) rect(x + i, k, 2.6, 8, 0, '#e5cd9c')
    for (let i = 4; i < h - 3; i += 5)
      for (let k of [x - 7, x + w]) rect(k, y + i, 8, 2.6, 0, '#dfc78b')
    rect(x, y, w, h, 3, shade(x, y, w, h, ['#414857', '#141c29', '#252c38']), ink, 2)
    rect(x + 6, y + 6, 5, 5, 3, '#848e9f')
    if (title) text(title, x + w * 0.14, y + h * 0.56, Math.min(14, w * 0.122), '#a0abbb')
    raised('logic', x, y, w, h, 3, 12, 0x0a101b)
  }
  for (let j = 0; j < 12; j++) {
    for (let k = 0; k < 14; k++) {
      let x = 134 + k * 38,
        y = 340 + j * 37
      rect(x, y, 20, 8, 1, metal(x, y, 20, 0))
      rect(x + 4, y, 12, 8, 0, rnd() > 0.65 ? '#c5945a' : '#252d37')
      if (k % 4 === 0) text('R' + Math.floor(rnd() * 220), x, y - 4, 7)
    }
  }
  chip(284, 441, 178, 173, '')
  rect(297, 453, 152, 148, 5, metal(300, 450, 123, 88), '#8f979f', 2)
  for (let i = 0; i < 18; i++)
    rect(
      301 + i * 8,
      458,
      6,
      138,
      1,
      shade(300 + i * 8, 464, 7, 0, ['#ebf2fd', '#565c67', '#121924']),
    )
  raised('logic', 297, 453, 152, 148, 5, 34, 0x5d6472)
  for (let k = 0; k < 3; k++) chip(188, 389 + k * 102, 61, 70, 'U0' + (4 + k))
  for (let k = 0; k < 4; k++) chip(282 + k * 63, 347, 42, 63, '')
  chip(523, 432, 92, 93, 'DA · 04')
  chip(514, 578, 65, 77, 'I/O')
  chip(196, 660, 107, 90, 'MX-041')
  for (let i = 0; i < 3; i++) {
    const x = 364 + i * 82,
      y = 713
    rect(x - 4, y - 4, 70, 60, 4, ink)
    rect(x, y, 62, 52, 3, metal(x, y, 62, 10))
    raised('logic', x, y, 62, 52, 3, 23, 0x7e848d)
  }
  for (let i = 0; i < 4; i++) {
    const x = 522 + 36 * i
    rect(x, 349, 29, 29, 15, metal(x, 349, 19, 22), ink, 4)
    rect(x + 4, 362, 21, 2, 0, '#5b6470')
    raised('logic', x, 349, 29, 29, 14, 25, 0x1e2735)
  }
  for (let j = 0; j < 2; j++) {
    rect(112, 401 + j * 180, 28, 144, 1, ink)
    for (let i = 0; i < 20; i++) rect(111, 405 + j * 180 + 7 * i, 26, 4, 1, gold(111, 404, 28, 0))
    raised('logic', 112, 401 + j * 180, 28, 144, 1, 16, 0x272129)
  }
  for (let i = 0; i < 32; i++) rect(244 + i * 9, 793, 6, 31, 1, gold(250, 784, 0, 36))
  for (const x of [138, 665]) for (const y of [319, 799]) screw('logic', x, y, 11)
  text('DA   /   MX-041        REV C', 292, 324, 12)
  return { maps, relief }
}
